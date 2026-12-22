export var WebsocketMessageType;
(function (WebsocketMessageType) {
    WebsocketMessageType["Request"] = "request";
    WebsocketMessageType["Response"] = "response";
    WebsocketMessageType["Error"] = "error";
    WebsocketMessageType["GameObjects"] = "gameObjects";
    WebsocketMessageType["ApplyHeroUpdates"] = "applyHeroUpdates";
})(WebsocketMessageType || (WebsocketMessageType = {}));
