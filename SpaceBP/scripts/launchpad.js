import * as mc from "@minecraft/server";
import * as db from "./api/database.js";

const vectors = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1], [0, 0]];
const launchpads = new db.database('launchpads');
if (typeof launchpads.get() === 'object' && !(Array.isArray(launchpads.get()))) {
    launchpads.set([]);
}

function within(pos, area) {
    let pos1 = area[0];
    let pos2 = area[1];
    return (
        pos[0] >= pos1[0] &&
        pos[0] <= pos2[0] &&
        pos[1] >= pos1[1] &&
        pos[1] <= pos2[1] &&
        pos[2] >= pos1[2] &&
        pos[2] <= pos2[2]);
}

function packLocation(location) {
    return [location.x, location.y, location.z];
}

function testBlocks(dimension, start, end, y, filter) {
    let test = 0;
    let pos1 = {
        x: Math.min(start[0], end[0]),
        z: Math.min(start[1], end[1])
    }
    let pos2 = {
        x: Math.max(start[0], end[0]),
        z: Math.max(start[1], end[1])
    }
    for (let x = pos1.x; x <= pos2.x; x++) {
        for (let z = pos1.z; z <= pos2.z; z++) {
            if (dimension.getBlock(new mc.BlockLocation(x, y, z)).typeId == filter) {
                test++;
            }
        }
    }
    return test;
}

function updateLaunchpadPermutations(dimension, start, end, y) {
    let pos1 = {
        x: Math.min(start[0], end[0]),
        z: Math.min(start[1], end[1])
    }
    let pos2 = {
        x: Math.max(start[0], end[0]),
        z: Math.max(start[1], end[1])
    }
    for (let x = pos1.x; x <= pos2.x; x++) {
        for (let z = pos1.z; z <= pos2.z; z++) {
            let block = dimension.getBlock(new mc.BlockLocation(x, y, z))
            let permutation = block.permutation;
            let property = permutation.getState('space:construction');
            property.value = true;
            block.setPermutation(permutation);
        }
    }
}

//launchpad construction
mc.world.events.blockPlace.subscribe((evt) => {
    let block = evt.block;
    if (block.typeId == 'space:launchpad') {
        let constructed;
        let constructionVector;
        for (let vector of vectors) {
            let start = [block.location.offset(vector[0], 0, vector[1]).x - 1, block.location.offset(vector[0], 0, vector[1]).z - 1]
            let end = [block.location.offset(vector[0], 0, vector[1]).x + 1, block.location.offset(vector[0], 0, vector[1]).z + 1]
            if (testBlocks(block.dimension, start, end, block.location.y, 'space:launchpad') == 9) {
                constructed = true;
                constructionVector = vector;
                break;
            }
        }
        if (constructed) {
            let vector = constructionVector;
            let center = block.location.offset(vector[0], 0, vector[1])
            let start = [center.x - 1, center.z - 1]
            let end = [center.x + 1, center.z + 1]
            updateLaunchpadPermutations(block.dimension, start, end, block.location.y);
            let lp = launchpads.get();
            lp.push({x: center.x, y: center.y, z: center.z, charger: false});
            launchpads.set(lp);
        }
    }
})

//launchpad deconstruction
mc.world.events.blockBreak.subscribe((evt) => {
    let block = evt.block;
    if (evt.brokenBlockPermutation.getState('space:construction') === null) return;
    if (evt.brokenBlockPermutation.getState('space:construction').value) {
        for (let vector of vectors) {
            let center = block.location.offset(vector[0], 0, vector[1])
            let start = [center.x - 1, center.z - 1]
            let end = [center.x + 1, center.z + 1]
            if (testBlocks(block.dimension, start, end, block.location.y, 'space:launchpad') == 8) {
                evt.dimension.runCommandAsync(`fill ${start[0]} ${block.y} ${start[1]} ${end[0]} ${block.y} ${end[1]} air 0 destroy`);
                let lp = launchpads.get();
                let index = lp.find((e) => {
                    if (e.x == center.x && e.y == center.y && e.z == center.z) {
                        return true;
                    }
                })
                lp.splice(index, 1)
                launchpads.set(lp);
                break;
            }
        }
    }
})

function getTargetedBlockLocation(location, face) {
    let vector;
    switch (face) {
        case "down":
            vector = [location.x, location.y - 1, location.z]
        case "up":
            vector = [location.x, location.y + 1, location.z]
        case "north":
            vector = [location.x, location.y, location.z - 1]
        case "south":
            vector = [location.x, location.y, location.z + 1]
        case "west":
            vector = [location.x - 1, location.y, location.z]
        case "east":
            vector = [location.x + 1, location.y, location.z]
    }
    return vector;
}

function getLaunchpadArea(launchpad) {
    return [[launchpad.x - 2, launchpad.y, launchpad.z - 2], [launchpad.x + 2, launchpad.y, launchpad.z + 2]];
}

//rocket charger validation
mc.world.events.beforeItemUseOn.subscribe((evt) => {
    let block = evt.item;
    if (block.typeId == 'space:rocket_charger') {
        let cancel = true;
        let lp = launchpads.get()
        for (let launchpad of lp) {
            if (within(getTargetedBlockLocation(evt.blockLocation, evt.blockFace), getLaunchpadArea(launchpad)) && !(launchpad.charger)) {
                cancel = false;
                launchpad.charger = true;
                launchpads.set(lp);
            }
        }
        if (cancel) {
            evt.cancel = true;
        }
    }
})

//rocket charger placed
mc.world.events.blockPlace.subscribe((evt) => {
    let block = evt.block;
    let lp = launchpads.get();
    for (let launchpad of lp) {
        if (within(packLocation(evt.block.location), getLaunchpadArea(launchpad))) {
            let entities = evt.dimension.getEntitiesAtBlockLocation(new mc.BlockLocation(launchpad.x, launchpad.y, launchpad.z));
            if (entities.length > 0) {
                let rocket = entities[0];
                rocket.triggerEvent('space:update_charger')
            }
            break;
        }
    }
})

//rocket charger break
mc.world.events.blockBreak.subscribe((evt) => {
    let blockId = evt.brokenBlockPermutation.type.id;
    if (blockId == 'space:rocket_charger') {
        let lp = launchpads.get()
        for (let launchpad of lp) {
            if (within(packLocation(evt.block.location), getLaunchpadArea(launchpad))) {
                launchpad.charger = false;
                launchpads.set(lp);
            }
        }
    }
})

