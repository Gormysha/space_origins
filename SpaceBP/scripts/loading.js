import * as mc from "@minecraft/server";
import * as ui from '@minecraft/server-ui';
import * as gen from "./generator.js";
import * as ps from "./planets.js";
import * as db from './api/database.js';
import * as cmd from './api/cmd.js';

const planets = [ps.moon, ps.mars];

mc.world.afterEvents.playerSpawn.subscribe(async (evt) => {
    if (!(evt.initialSpawn)) return;

    let worldInfo = new db.database('world_info');
    let loadedPlanets = worldInfo.get().loadedPlanets ?? [];
    if (loadedPlanets.join(';') == planets.map(p => p.name).join(';')) return;

    let player = evt.player;
    let form = new ui.ActionFormData().title('so_welcome').body('loading_screen.welcome').button('Start');

    while(true) {
        let result = await form.show(player);
        if (result.cancelationReason == "UserBusy") continue;
        break;
    }

    let console = new cmd.Console(player);
    console.run(`gamemode creative`)
    player.teleport({x: 0, y: 0, z: 0}, {dimension: mc.world.getDimension("the_end")});
    for (let planet of planets) {
        if (loadedPlanets.indexOf(planet.name) !== -1) continue;

        player.teleport({ x: planet.location.x, y: 164, z: planet.location.z }, {rotation: {x: 90, y: 0}});
        await gen.load(planet, player);
        loadedPlanets.push(planet.name);
    }

    worldInfo.set({loadedPlanets: loadedPlanets})
    console.run(`gamemode survival`)
    player.teleport(mc.world.getDefaultSpawnLocation(), {dimension: mc.world.getDimension("overworld")});
})