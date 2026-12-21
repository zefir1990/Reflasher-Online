export class Paths {
    declare static assetsDirectory: string;
    declare static textureExtension: string;
    declare static modelExtension: string;
    declare static skyboxEnvironmentExtension: string;
    declare static modelSuffix: string;
    declare static textureSuffix: string;
    declare static skyboxEnvironmentSuffix: string;
    static modelPath(name: string) {
        return "./" + this.assetsDirectory + "/" + name + this.modelSuffix + this.modelExtension;
    }
    static texturePath(name: string) {
        return "./" + this.assetsDirectory + "/" + name + this.textureSuffix + this.textureExtension;
    }
    static environmentPath(name: string) {
        return name + this.skyboxEnvironmentSuffix + this.skyboxEnvironmentExtension;
    }
    static skyboxFrontTexturePath(name: string) {
        return name + ".skybox.front";
    }
    static skyboxBackTexturePath(name: string) {
        return name + ".skybox.back";
    }
    static skyboxTopTexturePath(name: string) {
        return name + ".skybox.top";
    }
    static skyboxBottomTexturePath(name: string) {
        return name + ".skybox.bottom";
    }
    static skyboxLeftTexturePath(name: string) {
        return name + ".skybox.left";
    }
    static skyboxRightTexturePath(name: string) {
        return name + ".skybox.right";
    }
}
Paths.assetsDirectory = "assets";
Paths.textureExtension = "jpg";
Paths.modelExtension = "glb";
Paths.skyboxEnvironmentExtension = "hdr";
Paths.modelSuffix = ".model.";
Paths.textureSuffix = ".texture.";
Paths.skyboxEnvironmentSuffix = ".skybox.environment.";
