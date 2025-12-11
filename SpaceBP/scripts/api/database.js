import * as mc from '@minecraft/server';
import * as cmd from './cmd.js';

//export const console = new cmd.Console(mc.world.getDimension('minecraft:overworld'));

export class database {
    constructor(id) {
        this.id = id;
        if (mc.world.scoreboard.getObjective(`${this.id}`) == null) {
            this.data = {};
            mc.world.getDimension('minecraft:overworld').run(`scoreboard objectives add ${id} dummy ${id}`)
            mc.world.getDimension('minecraft:overworld').run(`scoreboard players set ${'"' + JSON.stringify(this.data).replaceAll('"', "'") + '"'} ${this.id} 0`);
        } else {
            let participant = mc.world.scoreboard.getObjective(`${this.id}`).getParticipants()[0];
            this.data = JSON.parse(participant.displayName.replaceAll("'", '"'));
        }
    }
    set(value) {
        mc.world.getDimension('minecraft:overworld').run(`scoreboard players reset ${'"' + JSON.stringify(this.data).replaceAll('"', "'") + '"'} ${this.id}`)
        this.data = value;
        mc.world.getDimension('minecraft:overworld').run(`scoreboard players set ${'"' + JSON.stringify(this.data).replaceAll('"', "'") + '"'} ${this.id} 0`);
    }
    get() {
        let copy = JSON.stringify(this.data) ?? "{}";
        return JSON.parse(copy);
    }
}