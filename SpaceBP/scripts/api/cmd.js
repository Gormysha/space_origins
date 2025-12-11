import * as mc from '@minecraft/server';

export const queue = [];
mc.system.runInterval(() => {
    for (let i = 0; i < 127; i++) {
        let task = queue.shift();
        if (task) {
            if (task.function) {
                task.function()
            } else {
                task.source.runCommandAsync(task.command);
            }
        }
    }
}, 1)

export class Console {
    constructor(player) {
        this.console = player;
        this.commands = 0;
    }
    run(command) {
        // return new Promise(async (resolve) => {
        //     if (this.commands < 127) {
        //         this.console.runCommandAsync(command);
        //     } else {
        //         await this.console.runCommandAsync(command);
        //         this.commands = 0;
        //     }
        //     this.commands = this.commands + 1;
        //     resolve(true);
        // })
        queue.push({ source: this.console, command: command })
    }
    awaitRun(command) {
        return new Promise(async (resolve) => {
            await this.console.runCommandAsync(command);
            resolve(true);
        })
    }
    test(command) {
        return new Promise(async (resolve) => {
            let result;
            if (this.commands < 127) {
                result = this.console.runCommandAsync(command).then(() => true, () => false);
            } else {
                result = await this.console.runCommandAsync(command).then(() => true, () => false);
                this.commands = 0;
            }
            this.commands = this.commands + 1;
            resolve(result);
        })
    }
}