import * as mc from "@minecraft/server";

mc.system.runInterval(() => {
    for (const system of mc.world.getDimension('overworld').getEntities({ 'type': 'space:solar_system' })) {
        const x = system.getProperty('space:x');
        const y = system.getProperty('space:y');
        const r = system.getProperty('space:r');

        const mv = system.getProperty('space:movement_velocity');
        const rv = system.getProperty('space:rotation_velocity');

        if (mv) {
            const newX = x + Math.cos(r * (Math.PI / 180)) * 100 * (mv / 20)
            const newY = y + Math.sin(r * (Math.PI / 180)) * 100 * (mv / 20)
            system.setProperty('space:x', newX)
            system.setProperty('space:y', newY)
        }
        if (rv) {
            const newR = (r + rv / 40) % 360
            system.setProperty('space:r', newR)
        }

        if (mc.system.currentTick % 5 === 0) {
            const newMV = Math.min(mv - 1 + 2 * parseInt(system.getProperty('space:acceleration')), 100)
            const newRV = Math.min(rv + 1 * system.getProperty('space:rotation'), 30)
            system.setProperty('space:movement_velocity', newMV);
            system.setProperty('space:rotation_velocity', newRV);
            const accelerator = system.dimension.getEntities({ 'type': 'space:accelerator', 'closest': 1, 'location': system.location })[0];
            accelerator?.setProperty('space:speed', newMV);
        }
    }
})

/*mc.world.events.tick.subscribe((eventData) => {
    for (let player of world.getPlayers()) {
        if (player.hasTag('system') && eventData.currentTick % 5 === 0  ) {
            let max_speed = world.scoreboard.getObjective('max_speed').getScore(player.scoreboard)
            if (angle[player.name] === undefined) {
                angle[player.name] = 0
            }
            if (speed[player.name] === undefined) {
                speed[player.name] = 0
            }
            if (rotation_speed[player.name] === undefined) {
                rotation_speed[player.name] = 0
            }
            if (rotate[player.name] === undefined) {
                rotate[player.name] = 0
            }
            let player_angle = angle[player.name] % 360

            if (acceleration[player.name] === true) {
                if (speed[player.name] < max_speed) {
                    speed[player.name] = speed[player.name] + 1
                }
            } else if (speed[player.name] > 0) {
                speed[player.name] = speed[player.name] - 1
            }
            if (rotate[player.name] != 0) {
                if (rotation_speed[player.name] < 30) {
                    rotation_speed[player.name] = rotation_speed[player.name] + 1
                }
            } else if (rotation_speed[player.name > 0]) {
                rotation_speed[player.name] = rotation_speed[player.name] - 1
            }
            angle[player.name] = player_angle + Math.round(rotation_speed[player.name] * rotate[player.name] * 1/40)
            player.runCommandAsync(`title @a actionbar ${Math.floor(Math.cos(angle[player.name] * (Math.PI / 180)) * 100 * (speed[player.name] / 20))}, ${Math.floor(Math.sin(angle[player.name] * (Math.PI / 180)) * 100 * (speed[player.name] / 20))}, ${speed[player.name]}, ${angle[player.name]}, ${rotate[player.name]}, ${rotation_speed[player.name]}`)
            if (speed[player.name] > 0) {
                player.runCommandAsync(`scoreboard players add @e[r=64,type=space:solar_system] x ${Math.floor(Math.cos(angle[player.name] * (Math.PI / 180)) * 100 * (speed[player.name] / 20))}`)
                player.runCommandAsync(`scoreboard players add @e[r=64,type=space:solar_system] y ${Math.floor(Math.sin(angle[player.name] * (Math.PI / 180)) * 100 * (speed[player.name] / 20))}`)
            }
            player.runCommandAsync(`scoreboard players set @e[r=64,type=space:accelerator] speed ${Math.floor(speed[player.name])}`)
            player.runCommandAsync(`scoreboard players set @e[r=64,type=space:accelerator] rotation ${rotate[player.name]}`)
            player.runCommandAsync(`scoreboard players set @e[r=64,type=space:solar_system] r ${angle[player.name]}`),
            player.runCommandAsync(`event entity @e[r=64,type=space:accelerator] space:update_speedometer`)
        }
    }
})*/

//very debug thing

mc.world.afterEvents.playerInteractWithEntity.subscribe((evt) => {
    if (!(evt.target.typeId === 'space:accelerator' || evt.target.typeId.startsWith('space:turn'))) return;
    const system = evt.target.dimension.getEntities({ 'closest': 1, 'location': evt.target.location, 'type': 'space:solar_system' })[0]
    if (!(system)) return;
    
    if (evt.target.typeId === 'space:accelerator') {
        evt.target.playAnimation(system.getProperty('space:acceleration') ? 'animation.accelerator.off' : 'animation.accelerator.on');
        system.setProperty('space:acceleration', (!(system.getProperty('space:acceleration'))))
    } else if (evt.target.typeId.startsWith('space:turn')) {
        evt.target.playAnimation(system.getProperty('space:rotation') ? 'animation.turn.off' : 'animation.turn.on');
        evt.target.setProperty('space:texture', !Math.abs(system.getProperty('space:rotation')))
        system.setProperty('space:rotation', !(system.getProperty('space:rotation')) ? ['left', 'none', 'right'].indexOf(evt.target.typeId.split('_')[1]) : 0)
    }
})
/*world.events.dataDrivenEntityTriggerEvent.subscribe((eventData) => {
    let eventId = eventData.id
    let player = eventData.entity
    if (eventId == 'space:turn_accelerator_player') {
        if (acceleration[player.name] === true) {
            acceleration[player.name] = false
            player.runCommandAsync("playanimation @e[type=space:accelerator,r=16] animation.accelerator.off")
        } else {
            acceleration[player.name] = true
            player.runCommandAsync("playanimation @e[type=space:accelerator,r=16] animation.accelerator.on")
        }
    } else if (eventId == 'space:turn_right_player' || eventId == 'space:turn_left_player') {
        if (rotate[player.name] != 0) {
            rotate[player.name] = 0
            player.runCommandAsync("event entity @e[family=turn,r=16] space:off")
        } else {
            if (eventId == 'space:turn_right_player') {
                player.runCommandAsync("event entity @e[type=space:turn_right,r=16] space:on")
            } else if (eventId == 'space:turn_left_player') {
                player.runCommandAsync("event entity @e[type=space:turn_left,r=16] space:on")
            }
            rotate[player.name] = (eventId == 'space:turn_right_player') ? -1 : 1
        }
    }
})*/