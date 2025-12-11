import * as mc from "@minecraft/server";
import * as perlin from "./perlin.js";
import * as cmd from './api/cmd.js'
import { quickNoise } from "./quick_noise.js";

const chunkSize = 16;

function randomWay(rand) {
    if (rand == 0) {
        var way = -1
    } else if (rand == 1) {
        var way = 1
    }
    return way;
}

function randInt(min, max) {
    return Math.floor(Math.random() * (max + 1 - min)) + min;
}

function sleep(ticks) {
    return new Promise((resolve, reject) => {
        mc.system.runTimeout(() => {
            resolve();
        }, ticks)
    })
}

export let noiseArray = [];

export async function gentest(player) {
    let commands = 0;
    let origin = {
        x: planet.location.x,
        z: planet.location.z
    }
    for (let y = 0; y < 256; y++) {
        for (let x = 0; x < 256; x++) {
            if (commands < 127) {
                player.runCommandAsync(`fill ${origin.x + x} 0 ${origin.z + y} ${origin.x + x} 64 ${origin.z + y} stone`)
                player.teleport({ x: origin.x + x, y: 128, z: origin.z + y }, world.getDimension(`minecraft:the_end`), 0, 0);
            } else {
                await player.runCommandAsync(`fill ${origin.x + x} 0 ${origin.z + y} ${origin.x + x} 64 ${origin.z + y} stone`)
                player.teleport({ x: origin.x + x, y: 128, z: origin.z + y }, world.getDimension(`minecraft:the_end`), 0, 0);
                commands = 0
            }

            commands++
        }
    }
}

/*export let queue = [];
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
}, 1)*/

class Seed {
    constructor() {
        this.x = Math.round(Math.random() * 2147483647)
        this.y = Math.round(Math.random() * 2147483647)
        this.z = Math.round(Math.random() * 2147483647)
    }
}

function fade(fade, x) {
    return (fade[0] - x) / (fade[1] - fade[0]) + 1;
}

function interpolate(x0, x1, y0, y1, i) {
    return y0 + (y1 - y0) * (i - x0) / (x1 - x0);
}

async function applyLandscape(dimension, x, z, height, tunnelSeed, cavernSeed, planet) {
    let caverns = planet.caves.caverns;
    let tunnels = planet.caves.tunnels;
    let cavernPos = {
        x: x + cavernSeed.x,
        z: z + cavernSeed.z
    }
    let tunnelPos = {
        x: x + tunnelSeed.x,
        z: z + tunnelSeed.z
    }
    let material;
    for (let y = 0; y <= height; y++) {
        if (y > height - planet.materials.thickness) {
            material = planet.materials.surface;
        } else {
            material = planet.materials.foundation;
        }
        //let cavernNoise = perlin.Noise3D(cavernPos.x * caverns.frequency, (y + cavernSeed.y) * caverns.frequency, cavernPos.z * caverns.frequency);
        let cavernNoise = quickNoise.noise(cavernPos.x * caverns.frequency, (y + cavernSeed.y) * caverns.frequency, cavernPos.z * caverns.frequency);
        cavernNoise += 1.0;
        cavernNoise *= 0.5;
        let cavernFade = y > height - caverns.fade ? interpolate(height - caverns.fade, height, 1, 0, y) : 1;
        //let tunnelNoise = perlin.Noise3D(tunnelPos.x * tunnels.frequency, (y + tunnelSeed.y) * tunnels.frequency, tunnelPos.z * tunnels.frequency);
        let tunnelNoise = quickNoise.noise(tunnelPos.x * tunnels.frequency, (y + tunnelSeed.y) * tunnels.frequency, tunnelPos.z * tunnels.frequency);
        tunnelNoise += 1.0;
        tunnelNoise *= 0.5;
        let tunnelFade = y > height - tunnels.fade ? interpolate(height - tunnels.fade, height, 1, 0, y) : 1;
        let isCave = (cavernNoise < caverns.treshold * cavernFade) || (tunnelNoise > tunnels.threshold && tunnelNoise < tunnels.size * tunnelFade);
        if (!(isCave)) {
            dimension.getBlock(new mc.BlockLocation(x, y, z)).setType(mc.BlockTypes.get(material))
        }
    }
}

function getPointValue(map, value, fade = false) {
    let result;
    let points = Array.from(map.keys())
    let reversed_points = points.slice().reverse();
    let keys = [
        reversed_points.find(x => x <= value),
        points.find(x => x > value)
    ]
    let values = [
        map.get(keys[0]),
        map.get(keys[1])
    ]
    if (fade) {
        value = perlin.Fade(value);
    }
    result = interpolate(keys[0], keys[1], values[0], values[1], value);
    return result;
}

function getHeight(x, z, seeds, planet) {
    //DEBUG THING, NEEDS TO BE REMOVED
    if (!(noiseArray[x])) {
        noiseArray[x] = [];
    }
    noiseArray[x][z] = [];
    //end of debug thing
    if (Array.isArray(planet.noise)) {
        let result = planet.height;
        let i = 0;
        for (let noise of planet.noise) {
            let value = perlin.OctaveNoise(x * noise.frequency + seeds[i].x, z * noise.frequency + seeds[i].z, noise.octaves, noise.persistence);
            let height = Math.ceil(value * noise.amplitude) * (noise.step ?? 1);
            let influence;
            if (noise.influence) {
                influence = getPointValue(noise.influence, value, noise.fade);
            } else {
                influence = 1;
            }
            noiseArray[x][z].push(`[${value}, ${height}, ${influence}]`); //also for debug
            result += height * influence;
            i++;
        }
        return Math.floor(result);
    } else {
        let noise = perlin.OctaveNoise(x * planet.noise.frequency, z * planet.noise.frequency, planet.noise.octaves, planet.noise.persistence);
        let height = Math.ceil(planet.noise.amplitude * noise) * (planet.noise.step ?? 1) + planet.height;
        return Math.floor(height);
    }
}

function fillBlocks(console, ...args) {
    return new Promise((resolve, reject) => {
        try {
            console.dimension.fillBlocks(...args);
            resolve();
        } catch (e) {
            mc.system.run(() => {
                fillBlocks(console, ...args).then(() => {
                    resolve();
                });
            })
        }  
    })
}

async function createChunk(dimension, origin = { x: 0, z: 0 }, chunk = { x: 0, z: 0 }, planet, seeds, console) {
    let chunkPos = {
        x: origin.x + chunkSize * chunk.x,
        z: origin.z + chunkSize * chunk.z
    }
    console.run(`tp @s ${chunkPos.x} 164 ${chunkPos.z}`)
    // while (true) {
    //     let test = await console.test(`fill ${chunkPos.x} 0 ${chunkPos.z} ${chunkPos.x + 15} 0 ${chunkPos.z + 15} stone`);
    //     if (test) {
    //         break;
    //     }
    // }

    const foundationVolume = new mc.CompoundBlockVolume();
    const surfaceVolume = new mc.CompoundBlockVolume();
    for (let x = 0; x < chunkSize; x++) {
        for (let z = 0; z < chunkSize; z++) {
            let pos = {
                x: chunk.x * chunkSize + x,
                z: chunk.z * chunkSize + z
            };
            let location = {
                x: origin.x + pos.x,
                z: origin.z + pos.z
            };
            let height = getHeight(location.x, location.z, seeds, planet);
            foundationVolume.pushVolume({volume:new mc.BlockVolume({x:location.x,y:0,z:location.z},{x:location.x,y:height - (planet.materials.thickness ?? 0),z:location.z})})
            //console.run(`fill ${location.x} 0 ${location.z} ${location.x} ${height - (planet.materials.thickness ?? 0)} ${location.z} ${planet.materials.foundation}`);
            if (planet.materials.thickness) {
                //console.run(`fill ${location.x} ${height - planet.materials.thickness} ${location.z} ${location.x} ${height} ${location.z} ${planet.materials.surface}`);
                surfaceVolume.pushVolume({volume:new mc.BlockVolume({x:location.x,y:height - planet.materials.thickness,z:location.z},{x:location.x,y:height,z:location.z})})
            }
            let caves = planet.caves
            for (let cave of caves) {
                let sizeNoise = perlin.OctaveNoise(pos.x * cave.size_frequency + seeds[2].x, pos.z * cave.size_frequency + seeds[2].z, cave.size_octaves ?? 1, cave.size_persistence ?? 1);
                if (sizeNoise > Array.from(cave.threshold.entries())[1][0]) {
                    let heightNoise = perlin.OctaveNoise(pos.x * cave.height_frequency + seeds[1].x, pos.z * cave.height_frequency + seeds[1].z, cave.height_octaves ?? 1, cave.height_persistence ?? 1);
                    let caveSize = Math.floor(getPointValue(cave.threshold, sizeNoise))
                    let caveHeight = Math.floor(heightNoise * (height/* - caveSize*/));
                    let totalHeight = caveHeight + caveSize;
                    // let sizeFactor = totalHeight > maxHeight ? interpolate(maxHeight, height, 1, 0, totalHeight) : 1;
                    // caveSize *= sizeFactor;
                    foundationVolume.pushVolume({volume:new mc.BlockVolume({x:location.x,y:caveHeight,z:location.z},{x:location.x,y:totalHeight,z:location.z}), action:'Subtract'})
                    //console.run(`fill ${location.x} ${caveHeight} ${location.z} ${location.x} ${totalHeight} ${location.z} air`)
                }
            }
            if (planet.functions) {
                for (let command of planet.functions) {
                    command(console, location.x, height, location.z);
                }
            }
        }
    }

    await fillBlocks(console.console, foundationVolume, mc.BlockTypes.get(planet.materials.foundation));
    await fillBlocks(console.console, surfaceVolume, mc.BlockTypes.get(planet.materials.surface));
    for (let ore of planet.ores) {
        let veins = randInt(ore.frequency.min, ore.frequency.max);
        let oreType = mc.BlockTypes.get(ore.id);
        for (let vein = 0; vein < veins; vein++) {
            let pos = {
                x: chunk.x * 16 + Math.floor(Math.random() * 16),
                y: randInt(ore.height.min, ore.height.max),
                z: chunk.z * 16 + Math.floor(Math.random() * 16)
            }
            let size = randInt(ore.vine.min, ore.vine.max);
            for (let i = 0; i < size; i++) {
                cmd.queue.push({function: () => {
                    let block = dimension.getBlock({x: origin.x + pos.x, y: pos.y, z: origin.z + pos.z});
                    if (ore.may_replace.indexOf(block.typeId) !== -1) {
                        block.setType(oreType)
                    }
                }})
                let axis = Math.floor(Math.random() * 3);
                let direction = randomWay(Math.round(Math.random()))
                if (axis == 0) {
                    pos.x = ((pos.x + direction) < planet.size && (pos.x + direction) > 0) ? (pos.x + direction) : pos.x
                } else if (axis == 1) {
                    pos.y = ((pos.y + direction) < 255 && (pos.y + direction) > 0) ? (pos.y + direction) : pos.y
                } else if (axis == 2) {
                    pos.z = ((pos.z + direction) < planet.size && (pos.z + direction) > 0) ? (pos.z + direction) : pos.z
                }
            }
        }
    }
    if (!(planet.ignore_bedrock)) {
        console.run(`fill ${chunkPos.x} 0 ${chunkPos.z} ${chunkPos.x + 15} 0 ${chunkPos.z + 15} bedrock`)
    }
    return true;
}

async function clearChunk() {}

function getFeatureCornerBlockArray(dimension, pos, size, y) {
    return [
        dimension.getBlock(new mc.BlockLocation(pos.x, y, pos.z)),
        dimension.getBlock(new mc.BlockLocation(pos.x + size.x - 1, y, pos.z)),
        dimension.getBlock(new mc.BlockLocation(pos.x + size.x - 1, y, pos.z + size.z - 1)),
        dimension.getBlock(new mc.BlockLocation(pos.x, y, pos.z + size.z - 1))
    ];
}

function findSurfaceFeatureHeight(dimension, pos, size, y) {
    let blocks = getFeatureCornerBlockArray(dimension, pos, size, y + 1);
    let airBlocks = blocks.filter(block => block.type == mc.BlockTypes.air);
    if (airBlocks.length > 2) {
        return y + 1;
    } else {
        return findSurfaceFeatureHeight(dimension, pos, size, y + 1);
    }
}

export async function load(planet, player) {
    //Init
    noiseArray = [];
    let console = new cmd.Console(player);
    let ores = planet.ores;
    let chunks = planet.size / chunkSize
    let origin = {
        x: planet.location.x,
        z: planet.location.z
    };
    let step = planet.noise.step ?? 1;
    let seeds = [new Seed(), new Seed(), new Seed()];
    console.run(`tellraw @a { "rawtext": [ { "translate": "loading.planet_name" }, { "translate": "planet_selection.${planet.name}.name" } ] }`);
    console.run(`tellraw @a { "rawtext": [ { "translate": "loading.landscape" } ] }`);

    while (true) {
        let test = await console.test(`fill ${origin.x} 0 ${origin.z} ${origin.x + 16} 0 ${origin.z + 16} stone`);
        if (test) {
            break;
        }
    }

    //Landscape
    let partSize = 512;
    let total = Math.pow(planet.size / chunkSize, 2)
    let counter = 0;
    let part = 0;
    let time = Date.now();
    let chunk = 0;
    let eta;
    // for (let x = 0; x < planet.size; x++) {
    //     let even = (x % 2) == 0;
    //     for (let y = 0; y < planet.size; y++) {
    //         let z = (even ? y : (planet.size - 1) - y);
    //         let pos = {
    //             x: origin.x + x,
    //             z: origin.z + z
    //         }
    //         let point = {
    //             x: (x + seed.x) * planet.noise.frequency,
    //             y: (z + seed.y) * planet.noise.frequency
    //         };
    //         let noise = perlin.OctaveNoise(point.x, point.y, planet.noise.octaves, planet.noise.persistence);
    //         let height = Math.round(planet.noise.amplitude * noise) * step + planet.noise.height;
    //         if (counter >= partSize) {
    //             counter = 0;
    //             part++;
    //             eta = Math.floor((Date.now() - time) / 1000) * (total - part);
    //             time = Date.now();
    //             await console.run(`title @s actionbar §e${part}/${total}, ETA: ${Math.floor(eta / 60)}:${eta % 60}`);
    //         }
    //         counter++;
    //         column(player.dimension, pos.x, pos.z, 0, height - planet.materials.thickness, planet.materials.foundation, seed, seed2, planet.caves)
    //         column(player.dimension, pos.x, pos.z, height - planet.materials.thickness + 1, height, planet.materials.surface, seed, seed2, planet.caves)
    //         //player.teleport({ x: pos.x, y: -1, z: pos.z }, player.dimension, 0, 90);
    //         // await console.run(`fill ${pos.x} 0 ${pos.z} ${pos.x} ${height - planet.materials.thickness} ${pos.z} ${planet.materials.foundation}`);
    //         // await console.run(`fill ${pos.x} ${height - planet.materials.thickness + 1} ${pos.z} ${pos.x} ${height} ${pos.z} ${planet.materials.surface}`)
    //     }
    // }

    for (let x = 0; x < chunks; x++) {
        let even = (x % 2) == 0;
        for (let y = 0; y < chunks; y++) {
            let z = (even ? y : chunks - 1 - y);
            // if (counter >= partSize) {
            //     counter = 0;
            //     part++;
            //     eta = Math.floor((Date.now() - time) / 1000) * (total - part);
            //     time = Date.now();
            //     await console.run(`title @s actionbar §e${part}/${total}, ETA: ${Math.floor(eta / 60)}:${eta % 60}`);
            // }
            // counter++;
            await createChunk(player.dimension, origin, { x: x, z: z }, planet, seeds, console);
            await sleep(1);
            chunk++
            console.run(`title @s actionbar ${chunk}/${total}`)
        }
    }

    for (let feature of planet.features) {
        let amount = randInt(feature.amount.min, feature.amount.max)
        for (let i = 0; i < amount; i++) {
            let pos = {
                x: origin.x + randInt(0, planet.size - feature.size.x),
                z: origin.z + randInt(0, planet.size - feature.size.z)
            }
            console.run(`tp @s ${pos.x} 128 ${pos.z}`)
            feature.on_placed(console, pos.x, pos.z)
        }
    }

    console.run(`say Time elapsed: ${Math.floor((Date.now() - time) / 1000)}`)
    //Ores
    // for (let ore of ores) {
    //     for (let x = 0; x < chunks; x++) {
    //         for (let y = 0; y < chunks; y++) {
    //             player.teleport({ x: origin.x + x * 16, y: -1, z: origin.z + y * 16 }, player.dimension, 0, 0);
    //             let veins = randInt(ore.frequency.min, ore.frequency.max);
    //             for (let vein = 0; vein < veins; vein++) {
    //                 let pos = {
    //                     x: origin.x + x * 16 + 16 * Math.floor(Math.random() * 16),
    //                     y: randInt(ore.height.min, ore.height.max),
    //                     z: origin.z + y * 16 + 16 * Math.floor(Math.random() * 16)
    //                 }
    //                 let size = randInt(ore.vine.min, ore.vine.max);
    //                 for (let i = 0; i < size; i++) {
    //                     let block = player.dimension.getBlock(new mc.BlockLocation(pos.x, pos.y, pos.z));
    //                     if (ore.may_replace.indexOf(block.typeId) !== -1) {
    //                         console.run(`setblock ${pos.x} ${pos.y} ${pos.z} ${ore.id}`)
    //                     }
    //                     let axis = Math.floor(Math.random() * 3);
    //                     let direction = randomWay(Math.round(Math.random()))
    //                     if (axis == 0) {
    //                         pos.x = ((pos.x + direction) < planet.size && (pos.x + direction) > 0) ? (pos.x + direction) : x
    //                     } else if (axis == 1) {
    //                         pos.y = ((pos.y + direction) < 255 && (pos.y + direction) > 0) ? (pos.y + direction) : pos.y
    //                     } else if (axis == 2) {
    //                         pos.z = ((pos.z + direction) < planet.size && (pos.z + direction) > 0) ? (pos.z + direction) : pos.z
    //                     }
    //                 }
    //             }
    //         }
    //     }
    // }
}

export async function createPlanet(planet, player, caves, property) {
    let origin = {
        x: player.location.x,
        z: player.location.z
    }
    let step = planet.noise.step ?? 1
    let seed = {
        x: Math.round(Math.random() * 9007199254740991),
        y: Math.round(Math.random() * 9007199254740991),
        z: Math.round(Math.random() * 9007199254740991)
    }
    player.runCommandAsync(`tellraw @a { "rawtext": [ { "translate": "loading.planet_name" }, { "translate": "${planet.name}" } ] }`);
    player.runCommandAsync(`tellraw @a { "rawtext": [ { "translate": "loading.surface" } ] }`);
    for (let y = 0; y < planet.size; y++) {
        for (let x = 0; x < planet.size; x++) {
            let noise = perlin.OctaveNoise((x + seed.x) * planet.noise.frequency, (y + seed.y) * planet.noise.frequency, planet.noise.octaves, planet.noise.persistence);
            noise += 1.0;
            noise *= 0.5;
            let height = Math.round(planet.noise.amplitude * noise) * step + planet.noise.height;
            if ((x % 16 == 0) && (y % 16 == 0)) { player.runCommandAsync(`tp @s ${origin.x + x} -1 ${origin.z + y}`); player.runCommandAsync(`title @a actionbar §e${y / 16} / ${planet.size / 16}`); }
            await player.runCommandAsync(`fill ${origin.x + x} 0 ${origin.z + y} ${origin.x + x} ${height - planet.materials.thickness} ${origin.z + y} ${planet.materials.foundation}`)
            await player.runCommandAsync(`fill ${origin.x + x} ${height - planet.materials.thickness + 1} ${origin.z + y} ${origin.x + x} ${height} ${origin.z + y} ${planet.materials.surface}`)
        }
    }
    player.runCommandAsync(`tellraw @a { "rawtext": [ { "translate": "loading.ores" } ] }`)
    for (let i = 0; i < planet.ores.length; i++) {
        let ores = planet.ores
        for (let chunk_x = 0; chunk_x < (planet.size / 16); chunk_x++) {
            for (let chunk_y = 0; chunk_y < (planet.size / 16); chunk_y++) {
                player.runCommandAsync(`tp @s ${origin.x + chunk_x * 16} -1 ${origin.z + chunk_y * 16}`)
                let veins = Math.floor(Math.random() * (ores[i].frequency.max + 1) - ores[i].frequency.min) + ores[i].frequency.min
                for (let vein = 0; vein < veins; vein++) {
                    let vein_size = Math.floor(Math.random() * (ores[i].vine.max + 1) - ores[i].vine.min) + ores[i].vine.min
                    let x = 16 * chunk_x + Math.floor(Math.random() * 16)
                    let y = Math.floor(Math.random() * (ores[i].height.max + 1) - ores[i].height.min) + ores[i].height.min
                    let z = 16 * chunk_y + Math.floor(Math.random() * 16)
                    for (let block = 0; block < vein_size; block++) {
                        let oreBlock = player.dimension.getBlock(new BlockLocation(origin.x + x, y, origin.z + z))
                        if (ores[i].may_replace.indexOf(oreBlock.id) !== -1) {
                            try {
                                player.runCommandAsync(`setblock ${origin.x + x} ${y} ${origin.z + z} ${ores[i].id}`)
                            } catch {

                            }
                        }
                        let direction = Math.floor(Math.random() * 3)
                        let rand = Math.round(Math.random())
                        if (direction == 0) {
                            x = ((x + randomWay(rand)) < planet.size && (x + randomWay(rand)) > 0) ? (x + randomWay(rand)) : x
                        } else if (direction == 1) {
                            y = ((y + randomWay(rand)) < 255 && (y + randomWay(rand)) > 0) ? (y + randomWay(rand)) : y
                        } else if (direction == 2) {
                            z = ((z + randomWay(rand)) < planet.size && (z + randomWay(rand)) > 0) ? (z + randomWay(rand)) : z
                        }
                    }
                }
                player.runCommandAsync(`title @a actionbar §e${chunk_x} / ${planet.size / 16}`);
            }
        }
    }
    if (caves) {
        player.runCommandAsync(`tellraw @a { "rawtext": [ { "translate": "loading.caves" } ] }`)
        for (let y = 0; y < planet.size; y++) {
            for (let x = 0; x < planet.size; x++) {
                for (let z = 0; z < planet.caves.height; z++) {
                    let noise = perlin.Noise3D((x + seed.x) * planet.caves.frequency, (y + seed.y) * planet.caves.frequency, (z + seed.z) * planet.caves.frequency);
                    noise += 1.0;
                    noise *= 0.5;
                    if (noise > planet.caves.threshold) {
                        let givenBlock = player.dimension.getBlock(new BlockLocation(origin.x + x, z, origin.z + y))
                        givenBlock.setType(BlockTypes.air);
                    }
                }
            }
        }
    }
    player.runCommandAsync(`tellraw @a { "rawtext": [ { "translate": "loading.barriers" } ] }`)
    for (let block = 0; block < planet.size; block += 16) {
        player.runCommandAsync(`tp @s ${origin.x + block} -1 ${origin.z}`)
        player.runCommandAsync(`fill ${origin.x + block} 0 ${origin.z} ${origin.x + block + 16} 255 ${origin.z} space:void_barrier`)
        player.runCommandAsync(`tp @s ${origin.x + block} -1 ${origin.z + planet.size}`)
        player.runCommandAsync(`fill ${origin.x + block} 0 ${origin.z + planet.size} ${origin.x + block + 16} 255 ${origin.z + planet.size} space:void_barrier`)
        player.runCommandAsync(`tp @s ${origin.x} -1 ${origin.z + block}`)
        player.runCommandAsync(`fill ${origin.x} 0 ${origin.z + block} ${origin.x} 255 ${origin.z + block + 16} space:void_barrier`)
        player.runCommandAsync(`tp @s ${origin.x + planet.size} -1 ${origin.z + block}`)
        player.runCommandAsync(`fill ${origin.x + planet.size} 0 ${origin.z + block} ${origin.x + planet.size} 255 ${origin.z + block + 16} space:void_barrier`)
    }
    for (let x = 0; x < planet.size; x += 16) {
        for (let z = 0; z < planet.size; z += 16) {
            player.runCommandAsync(`title @a actionbar §e${x / 16} / ${planet.size / 16}`);
            player.runCommandAsync(`fill ${origin.x + x} 0 ${origin.z + z} ${origin.x + x + 16} 0 ${origin.z + z + 16} space:void_barrier`)
            player.runCommandAsync(`fill ${origin.x + x} 255 ${origin.z + z} ${origin.x + x + 16} 255 ${origin.z + z + 16} space:void_barrier`)
        }
    }
    player.runCommandAsync(`tellraw @a { "rawtext": [ { "translate": "loading.completed" } ] }`)
    console.log(`WHAT WHAT WHAT WHAT WHAT WHAT WHAT WHAT`)
    world.setDynamicProperty(property, true)
}

export function createSystem(player) {
    let origin = {
        x: player.location.x,
        y: player.location.z
    }
    for (let x = 0; x < 512; x += 16) {
        for (let y = 0; y < 512; y += 16) {
            player.runCommandAsync(`tp @s ${origin.x + x} -1 ${origin.y + y}`)
            player.runCommandAsync(`fill ${origin.x + x} 8 ${origin.y + y} ${origin.x + x + 16} 128 ${origin.y + y + 16} air`)
            player.runCommandAsync(`fill ${origin.x + x} 0 ${origin.y + y} ${origin.x + x + 16} 0 ${origin.y + yz + z + 16} space:void_barrier`)
            player.runCommandAsync(`fill ${origin.x + x} 255 ${origin.y + y} ${origin.x + x + 16} 255 ${origin.y + y + z + 16} space:void_barrier`)
        }
        player.runCommandAsync(`tp @s ${origin.x + x} -1 ${origin.y}`)
        player.runCommandAsync(`fill ${origin.x + x} 0 ${origin.y} ${origin.x + x + 16} 255 ${origin.y} space:void_barrier`)
        player.runCommandAsync(`tp @s ${origin.x + x} -1 ${origin.y + 512}`)
        player.runCommandAsync(`fill ${origin.x + x} 0 ${origin.y + 512} ${origin.x + x + 16} 255 ${origin.y + 512} space:void_barrier`)
        player.runCommandAsync(`tp @s ${origin.x} -1 ${origin.y + y}`)
        player.runCommandAsync(`fill ${origin.x} 0 ${origin.y + y} ${origin.x} 255 ${origin.y + y + 16} space:void_barrier`)
        player.runCommandAsync(`tp @s ${origin.x + 512} -1 ${origin.y + y}`)
        player.runCommandAsync(`fill ${origin.x + 512} 0 ${origin.y + y} ${origin.x + 512} 255 ${origin.y + y + 16} space:void_barrier`)
    }
    player.runCommandAsync(`tp @s ${origin.x + 256} 128 ${origin.y + 256}`)
    player.runCommandAsync(`fill ~-4 ~-4 ~-4 ~4 ~4 ~4 iron_block`)
    player.runCommandAsync(`summon space:accelerator ~ ~ ~2`)
    player.runCommandAsync(`summon space:turn_left ~-1 ~ ~2`)
    player.runCommandAsync(`summon space:turn_left ~1 ~ ~2`)
}