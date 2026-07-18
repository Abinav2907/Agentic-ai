import os from "os";
import path from "path";

export class SystemPaths {
  static getHomeDirectory(): string {
    return os.homedir();
  }

  static getDownloadsDirectory(): string {
    return path.join(os.homedir(), "Downloads");
  }

  static getDesktopDirectory(): string {
    return path.join(os.homedir(), "Desktop");
  }

  static getDocumentsDirectory(): string {
    return path.join(os.homedir(), "Documents");
  }
}
