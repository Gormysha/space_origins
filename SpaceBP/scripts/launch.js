import { Location, world } from "@minecraft/server";
import * as generator from "./generator";

world.events.tick.subscribe((evt) => {
    let players = world.getPlayers()
    for (let player of players) {
        if (player.hasTag("launch")) {
            player.runCommandAsync(`give @s space:steel_ingot ${Math.floor(Math.random() * 6) + 5}`)
            player.runCommandAsync(`give @s space:duralumin_ingot ${Math.floor(Math.random() * 20) + 33}`)
            player.runCommandAsync(`kill @e[type=space:rocket,r=3,c=1]`)
            let spaceships = JSON.parse(world.getDynamicProperty('spaceships'))
            if (spaceships[player.name] === undefined) {
                let position = Object.keys(spaceships).length
                spaceships[player.name] = 65536 + 512 * position
                world.setDynamicProperty('spaceships', JSON.stringify(spaceships))
                player.addTag("docking"),
                player.addTag("selftp")
                player.teleport(new Location(spaceships[player.name], 0, 65536), world.getDimension("minecraft:the_end"), 0, 0)
            } else {
                player.teleport(new Location(spaceships[player.name] + 256, 128, 65792), world.getDimension("minecraft:the_end"), 0, 0)
            }
            player.removeTag("launch")
        } else if (player.hasTag(`docking`) && !(player.runCommandAsync(`summon space:dummy ~ ~ ~`).error)) {
            generator.createSystem(player)
            player.runCommandAsync(`scoreboard players set @s max_speed 5`)
            player.removeTag(`docking`)
        }
    }
})