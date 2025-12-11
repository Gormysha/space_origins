import * as mc from "@minecraft/server";
import * as VMath from './api/vmath.js'

//cauldron
mc.world.beforeEvents.itemUseOn.subscribe((evt) => {
    mc.system.run(() => {
        let block = evt.block;
    let item = evt.itemStack;
    let player = evt.source;
    let inventory = player.getComponent('inventory').container;

    //transformation
    if (block.typeId == 'minecraft:cauldron') {
        if (item.typeId == 'space:crushed_netherrack') {
            item.amount--;
            inventory.setItem(player.selectedSlot, item);
            block.setType(mc.BlockTypes.get('space:custom_cauldron'));
            let permutation = block.permutation;
            // let property = permutation.getState('space:type');
            // property.value = 'crushed_netherrack';
            block.setPermutation(permutation.withState('space:type', 'crushed_netherrack'));
        }
    }

    //test
    if (block.typeId == 'space:custom_cauldron') {
        let permutation = block.permutation;
        let type = permutation.getState('space:type');
        let level = permutation.getState('space:level');
        let processing = permutation.getState('space:processing');
        let underBlock = player.dimension.getBlock(VMath.add(block.location, new mc.Vector(0, -1, 0)));
        if (type == 'crushed_netherrack') {
            if (level == 12 && underBlock.typeId == 'minecraft:campfire' && !(processing)) {
                block.setPermutation(permutation.withState('space:processing', true));
            }
        } else if (type == 'netherrack_fuel') {
            if (item.typeId == 'minecraft:bucket') {
                if (item.amount == 1) {
                    inventory.setItem(player.selectedSlot, new mc.ItemStack(mc.ItemTypes.get('space:netherrack_fuel')));
                } else {
                    if (inventory.emptySlotsCount == 0) return;
                    inventory.addItem(new mc.ItemStack(mc.ItemTypes.get('space:netherrack_fuel')));
                    item.amount--;
                    inventory.setItem(player.selectedSlot, item);
                }
                block.setType(mc.BlockTypes.get('minecraft:cauldron'));
                block.dimension.runCommandAsync(`playsound bucket.fill_water @a ${block.x} ${block.y} ${block.z}`);
            }
        }
    }
    })
})

mc.world.afterEvents.playerPlaceBlock.subscribe((evt) => {
    let block = evt.block;
    if (block.typeId == 'minecraft:campfire') {
        let blockAbove = block.dimension.getBlock({x: block.location.x, y: block.location.y, z: block.location.z});
        let permutation = blockAbove.permutation;
        let type = permutation.getState('space:type');
        let level = permutation.getState('space:level');
        let processing = permutation.getState('space:processing');
        if (blockAbove.typeId == 'space:custom_cauldron' && level == 12 && type == 'crushed_netherrack' && !(processing)) {
            block.setPermutation(permutation.withState('space:processing', true));
        }
    }
})