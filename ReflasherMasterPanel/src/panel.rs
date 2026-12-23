use crate::server_processes::ServerProcesses;
use std::cell::RefCell;
use std::ffi::c_void;
use std::mem::zeroed;
use std::ptr::{null, null_mut};

type Handle = isize;
type WindowProcedure = unsafe extern "system" fn(Handle, u32, usize, isize) -> isize;

#[repr(C)]
struct WindowClass {
    style: u32,
    procedure: Option<WindowProcedure>,
    class_extra: i32,
    window_extra: i32,
    instance: Handle,
    icon: Handle,
    cursor: Handle,
    background: Handle,
    menu_name: *const u16,
    class_name: *const u16,
}

#[repr(C)]
struct Point {
    x: i32,
    y: i32,
}

#[repr(C)]
struct WindowMessage {
    window: Handle,
    message: u32,
    parameter: usize,
    data: isize,
    time: u32,
    point: Point,
    private: u32,
}

#[link(name = "user32")]
unsafe extern "system" {
    fn RegisterClassW(class: *const WindowClass) -> u16;
    fn CreateWindowExW(
        extended_style: u32,
        class: *const u16,
        title: *const u16,
        style: u32,
        x: i32,
        y: i32,
        width: i32,
        height: i32,
        parent: Handle,
        menu: Handle,
        instance: Handle,
        parameter: *mut c_void,
    ) -> Handle;
    fn DefWindowProcW(window: Handle, message: u32, parameter: usize, data: isize) -> isize;
    fn GetMessageW(message: *mut WindowMessage, window: Handle, minimum: u32, maximum: u32) -> i32;
    fn TranslateMessage(message: *const WindowMessage) -> i32;
    fn DispatchMessageW(message: *const WindowMessage) -> isize;
    fn ShowWindow(window: Handle, command: i32) -> i32;
    fn UpdateWindow(window: Handle) -> i32;
    fn PostQuitMessage(exit_code: i32);
    fn LoadCursorW(instance: Handle, cursor: *const u16) -> Handle;
    fn GetDlgItem(window: Handle, identifier: i32) -> Handle;
    fn MoveWindow(window: Handle, x: i32, y: i32, width: i32, height: i32, repaint: i32) -> i32;
    fn SetWindowTextW(window: Handle, text: *const u16) -> i32;
    fn SendMessageW(window: Handle, message: u32, parameter: usize, data: isize) -> isize;
    fn SetTimer(window: Handle, identifier: usize, interval: u32, callback: *const c_void)
    -> usize;
    fn KillTimer(window: Handle, identifier: usize) -> i32;
    fn MessageBoxW(window: Handle, text: *const u16, title: *const u16, style: u32) -> i32;
}

#[link(name = "kernel32")]
unsafe extern "system" {
    fn GetModuleHandleW(name: *const u16) -> Handle;
}

#[link(name = "gdi32")]
unsafe extern "system" {
    fn GetStockObject(index: i32) -> Handle;
}

#[link(name = "shell32")]
unsafe extern "system" {
    fn ShellExecuteW(
        window: Handle,
        operation: *const u16,
        file: *const u16,
        parameters: *const u16,
        directory: *const u16,
        show: i32,
    ) -> Handle;
}

const SERVER_BUTTON: i32 = 101;
const CLIENT_BUTTON: i32 = 102;
const OUTPUT_PANEL: i32 = 103;
const WINDOW_CHILD: u32 = 0x40000000;
const WINDOW_VISIBLE: u32 = 0x10000000;
const WINDOW_TAB_STOP: u32 = 0x00010000;
const WINDOW_OVERLAPPED: u32 = 0x00CF0000;
const WINDOW_VERTICAL_SCROLL: u32 = 0x00200000;
const WINDOW_BORDER: u32 = 0x00800000;
const EDIT_MULTILINE: u32 = 0x0004;
const EDIT_READ_ONLY: u32 = 0x0800;
const EDIT_AUTO_VERTICAL_SCROLL: u32 = 0x0040;

thread_local! {
    static SERVERS: RefCell<ServerProcesses> = RefCell::new(ServerProcesses::default());
}

pub fn run() {
    let class_name = wide("ReflasherMasterPanel");
    unsafe {
        let instance = GetModuleHandleW(null());
        let class = WindowClass {
            style: 0,
            procedure: Some(window_procedure),
            class_extra: 0,
            window_extra: 0,
            instance,
            icon: 0,
            cursor: LoadCursorW(0, 32512usize as *const u16),
            background: 16,
            menu_name: null(),
            class_name: class_name.as_ptr(),
        };
        if RegisterClassW(&class) == 0 {
            return;
        }
        let window = CreateWindowExW(
            0,
            class_name.as_ptr(),
            wide("Reflasher Online Master Panel").as_ptr(),
            WINDOW_OVERLAPPED,
            0x80000000u32 as i32,
            0x80000000u32 as i32,
            800,
            520,
            0,
            0,
            instance,
            null_mut(),
        );
        if window == 0 {
            return;
        }
        ShowWindow(window, 1);
        UpdateWindow(window);
        let mut message: WindowMessage = zeroed();
        while GetMessageW(&mut message, 0, 0, 0) > 0 {
            TranslateMessage(&message);
            DispatchMessageW(&message);
        }
    }
}

unsafe extern "system" fn window_procedure(
    window: Handle,
    message: u32,
    parameter: usize,
    data: isize,
) -> isize {
    match message {
        0x0001 => {
            create_controls(window);
            unsafe {
                SetTimer(window, 1, 100, null());
            }
            0
        }
        0x0005 => {
            let width = (data as usize & 0xffff) as i32;
            let height = ((data as usize >> 16) & 0xffff) as i32;
            unsafe {
                MoveWindow(GetDlgItem(window, SERVER_BUTTON), 12, 12, 130, 34, 1);
                MoveWindow(GetDlgItem(window, CLIENT_BUTTON), 152, 12, 130, 34, 1);
                MoveWindow(
                    GetDlgItem(window, OUTPUT_PANEL),
                    12,
                    58,
                    (width - 24).max(1),
                    (height - 70).max(1),
                    1,
                );
            }
            0
        }
        0x0111 if parameter >> 16 == 0 => {
            match parameter as i32 {
                SERVER_BUTTON => toggle_server(window),
                CLIENT_BUTTON => open_client(window),
                _ => (),
            }
            0
        }
        0x0113 => {
            update_output(window);
            0
        }
        0x0002 => {
            unsafe {
                KillTimer(window, 1);
            }
            SERVERS.with(|servers| servers.borrow_mut().stop());
            unsafe {
                PostQuitMessage(0);
            }
            0
        }
        _ => unsafe { DefWindowProcW(window, message, parameter, data) },
    }
}

fn create_controls(window: Handle) {
    create_control(
        window,
        "BUTTON",
        "Start Server",
        SERVER_BUTTON,
        WINDOW_TAB_STOP,
    );
    create_control(
        window,
        "BUTTON",
        "Start Client",
        CLIENT_BUTTON,
        WINDOW_TAB_STOP,
    );
    let output = create_control(
        window,
        "EDIT",
        "",
        OUTPUT_PANEL,
        WINDOW_BORDER
            | WINDOW_VERTICAL_SCROLL
            | EDIT_MULTILINE
            | EDIT_READ_ONLY
            | EDIT_AUTO_VERTICAL_SCROLL,
    );
    unsafe {
        SendMessageW(output, 0x00C5, 1_000_000, 0);
    }
}

fn create_control(window: Handle, class: &str, title: &str, identifier: i32, style: u32) -> Handle {
    unsafe {
        let control = CreateWindowExW(
            0,
            wide(class).as_ptr(),
            wide(title).as_ptr(),
            WINDOW_CHILD | WINDOW_VISIBLE | style,
            0,
            0,
            1,
            1,
            window,
            identifier as Handle,
            GetModuleHandleW(null()),
            null_mut(),
        );
        SendMessageW(control, 0x0030, GetStockObject(17) as usize, 1);
        control
    }
}

fn toggle_server(window: Handle) {
    SERVERS.with(|servers| {
        let mut servers = servers.borrow_mut();
        if servers.is_running() {
            servers.stop();
            append_output(window, "Server stopped.\r\n");
        } else {
            match servers.start() {
                Ok(()) => append_output(window, "Starting server on http://localhost:8080/\r\n"),
                Err(error) => append_output(window, &format!("{error}\r\n")),
            }
        }
        update_server_button(window, servers.is_running());
    });
}

fn update_output(window: Handle) {
    SERVERS.with(|servers| {
        let mut servers = servers.borrow_mut();
        for line in servers.drain_output() {
            append_output(window, &line);
        }
        if let Some(message) = servers.poll() {
            append_output(window, &format!("{message}\r\n"));
            servers.stop();
            update_server_button(window, false);
        }
    });
}

fn update_server_button(window: Handle, running: bool) {
    unsafe {
        SetWindowTextW(
            GetDlgItem(window, SERVER_BUTTON),
            wide(if running {
                "Stop Server"
            } else {
                "Start Server"
            })
            .as_ptr(),
        );
    }
}

fn append_output(window: Handle, text: &str) {
    unsafe {
        let output = GetDlgItem(window, OUTPUT_PANEL);
        SendMessageW(output, 0x00B1, usize::MAX, -1);
        SendMessageW(output, 0x00C2, 0, wide(text).as_ptr() as isize);
    }
}

fn open_client(window: Handle) {
    let result = unsafe {
        ShellExecuteW(
            window,
            wide("open").as_ptr(),
            wide("http://localhost:8080/").as_ptr(),
            null(),
            null(),
            1,
        )
    };
    if result <= 32 {
        unsafe {
            MessageBoxW(
                window,
                wide("Could not open the browser.").as_ptr(),
                wide("Reflasher Online Master Panel").as_ptr(),
                0x10,
            );
        }
    }
}

fn wide(text: &str) -> Vec<u16> {
    text.encode_utf16().chain(Some(0)).collect()
}
