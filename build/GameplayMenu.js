export class GameplayMenu {
    constructor(sceneController, buttons) {
        this.sceneController = sceneController;
        this.buttons = buttons;
        void this.sceneController;
    }
    show() {
        if (this.dialogElement) {
            return;
        }
        const dialogElement = document.createElement("dialog");
        dialogElement.className = "mapTravelMenu";
        for (const button of this.buttons) {
            const buttonElement = document.createElement("button");
            buttonElement.type = "button";
            buttonElement.className = "gamePlayUIButton";
            buttonElement.textContent = button.title;
            buttonElement.addEventListener("click", () => {
                this.hide();
                button.action();
            });
            dialogElement.appendChild(buttonElement);
        }
        dialogElement.addEventListener("close", () => {
            dialogElement.remove();
            if (this.dialogElement === dialogElement) {
                this.dialogElement = undefined;
            }
        });
        this.dialogElement = dialogElement;
        document.body.appendChild(dialogElement);
        dialogElement.showModal();
    }
    hide() {
        const dialogElement = this.dialogElement;
        if (!dialogElement) {
            return;
        }
        this.dialogElement = undefined;
        dialogElement.close();
        dialogElement.remove();
    }
    remove() {
        this.hide();
    }
}
