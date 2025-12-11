import * as mc from "@minecraft/server";
import * as perlin from "./perlin.js";
import * as generator from "./generator";

function pick(array) {
    return array[Math.floor(Math.random() * array.length)];
}

export const moon = {
    name: "moon",
    location: {
        x: 1024,
        z: 0
    },
    size: 128,
    height: 60,
    noise: {
        frequency: 0.06,
        octaves: 2,
        persistence: 1,
        amplitude: 5
    },
    materials: {
        surface: "space:moon_regolith",
        thickness: 6,
        foundation: "space:moon_stone"
    },
    caves: [
        {
            height_frequency: 0.01,
            height_octaves: 2,
            height_persistence: 0.5,
            size_frequency: 0.05,
            size: 16,
            fade: 16,
            threshold: new Map([
                [0, 0],
                [0.65, 0],
                [0.7, 12],
                [1, 16]
            ])
        },
        {
            height_frequency: 0.01,
            height_octaves: 2,
            height_persistence: 0.5,
            size_frequency: 0.05,
            fade: 8,
            threshold: new Map([
                [0, 0],
                [0.55, 0],
                [0.6, 8],
                [0.65, 8],
                [0.7, 0],
                [1, 0]
            ])
        }
    ],
    // caves: {
    //     caverns: {
    //         frequency: 0.1,
    //         treshold: 0.3,
    //         fade: 12
    //     },
    //     tunnels: {
    //         frequency: 0.02,
    //         threshold: 0.45,
    //         size: 0.1,
    //         fade: 4
    //     }
    // },
    ores: [
        {
            id: "space:sapphire_ore",
            frequency: {
                min: 48,
                max: 64
            },
            vine: {
                min: 3,
                max: 6
            },
            height: {
                min: 0,
                max: 60
            },
            may_replace: [
                "space:moon_stone"
            ]
        },
        {
            id: "space:graphite_ore",
            frequency: {
                min: 24,
                max: 32
            },
            vine: {
                min: 1,
                max: 2
            },
            height: {
                min: 0,
                max: 32
            },
            may_replace: [
                "space:moon_stone"
            ]
        },
        {
            id: "space:moon_iron_ore",
            frequency: {
                min: 24,
                max: 48
            },
            vine: {
                min: 1,
                max: 13
            },
            height: {
                min: 0,
                max: 60
            },
            may_replace: [
                "space:moon_stone"
            ]
        }
    ],
    features: [
        {
            placement: 'surface',
            size: {
                x: 16,
                z: 14
            },
            amount: {
                min: 1,
                max: 3
            },
            on_placed: (console, x, z) => {
                let halls = ['default', 'wool']
                let rooms = ['default', 'wool']
                // let rotation = Math.floor(Math.random() * 4)
                // let hall_shift = {x: 0, z: 0};
                // let rotation_argument;
                // if (rotation == 0) {
                //     rotation_argument = '0_degrees',
                //     hall_shift.x = -2
                // } else if (rotation == 1) {
                //     rotation_argument = '180_degrees',
                //     hall_shift.x = 2
                // }
                console.run(`structure load shelter:foundation ${x - 2} ${59} ${z}`);
                console.run(`structure load shelter:hall_${pick(halls)} ${x - 2} ${64} ${z}`);
                console.run(`structure load shelter:room_${pick(rooms)} ${x} ${68} ${z}`);
            }
        },
        {
            placement: 'surface',
            size: {
                x: 64,
                z: 64
            },
            amount: {
                min: 1,
                max: 1
            },
            on_placed: (console, x, z) => {
                console.run(`structure load quarry:quarry ${x} 32 ${z}`);
            }
        }
    ]
}

export const venus = {
    name: "venus",
    location: {
        x: 8192,
        z: 8192
    },
    height: 54,
    size: 256,
    noise: [
        {
            frequency: 0.025,
            octaves: 2,
            persistence: 0.5,
            amplitude: 20
        },
        {
            frequency: 0.01,
            octaves: 2,
            persistence: 0.5,
            amplitude: 128,
            influence: new Map([
                [0, 0],
                [0.5, 0],
                [0.7, 0.4],
                [1, 1.3]
            ])
        }
    ],
    functions: [
        (console, x, y, z) => {
            if (y > 98) {
                let depth = y - 98;
                console.run(`fill ${x} ${y} ${z} ${x} ${98 - depth} ${z} air`)
                if (depth >= 4) {
                    console.run(`fill ${x} ${94} ${z} ${x} ${98 - depth} ${z} lava`)
                }
            } else if (y <= 62) {
                console.run(`fill ${x} ${y} ${z} ${x} 62 ${z} lava`)
            }
        }
    ],
    materials: {
        surface: "space:venus_stone",
        thickness: 0,
        foundation: "space:venus_stone"
    },
    caves: [
        {
            height_frequency: 0.01,
            height_octaves: 2,
            height_persistence: 0.5,
            size_frequency: 0.06,
            size: 16,
            fade: 16,
            threshold: new Map([
                [0, 0],
                [0.6, 0],
                [0.7, 12],
                [1, 16]
            ])
        },
        {
            height_frequency: 0.015,
            height_octaves: 3,
            height_persistence: 0.75,
            size_frequency: 0.15,
            fade: 16,
            threshold: new Map([
                [0, 0],
                [0.45, 0],
                [0.5, 8],
                [0.55, 8],
                [0.6, 0],
                [1, 0]
            ])
        }
    ],
    ores: [],
    features: []
}

export const mars = {
    name: "mars",
    location: {
        x: 3072,
        z: 3072
    },
    height: 60,
    size: 128,
    noise: [
        {
            frequency: 0.01,
            octaves: 2,
            persistence: 0.5,
            amplitude: 32
        },
        {
            frequency: 0.03,
            octaves: 2,
            persistence: 0.5,
            amplitude: 32,
            influence: new Map([
                [0, 0],
                [0.5, 0],
                [0.65, 0.43],
                [1, 1]
            ])
        }
    ],
    functions: [
    ],
    materials: {
        surface: "space:mars_regolith",
        thickness: 16,
        foundation: "space:mars_stone"
    },
    caves: [
        {
            height_frequency: 0.01,
            height_octaves: 2,
            height_persistence: 0.5,
            size_frequency: 0.06,
            fade: 32,
            threshold: new Map([
                [0, 0],
                [0.6, 0],
                [0.65, 24],
                [1, 32]
            ])
        },
        {
            height_frequency: 0.015,
            height_octaves: 3,
            height_persistence: 0.75,
            size_frequency: 0.15,
            fade: 16,
            threshold: new Map([
                [0, 0],
                [0.45, 0],
                [0.5, 8],
                [0.55, 8],
                [0.6, 0],
                [1, 0]
            ])
        }
    ],
    ores: [
        {
            id: "space:mars_iron_ore",
            frequency: {
                min: 48,
                max: 72
            },
            vine: {
                min: 1,
                max: 13
            },
            height: {
                min: 0,
                max: 96
            },
            may_replace: [
                "space:mars_stone"
            ]
        },
        {
            id: "space:mars_redstone_ore",
            frequency: {
                min: 24,
                max: 32
            },
            vine: {
                min: 1,
                max: 8
            },
            height: {
                min: 0,
                max: 32
            },
            may_replace: [
                "space:mars_stone"
            ]
        }
    ],
    features: []
}

export const mercury = {
    name: "mercury",
    location: {
        x: 4096,
        z: 0
    },
    height: 60,
    size: 256,
    noise: [
        {
            frequency: 0.04,
            octaves: 3,
            persistence: 0.5,
            amplitude: 4
        },
        {
            frequency: 0.02,
            octaves: 4,
            persistence: 0.5,
            amplitude: 32,
            influence: new Map([
                [0, 0],
                [0.6, 0],
                [0.65, 0.3],
                [1, 1]
            ])
        }
    ],
    functions: [
    ],
    materials: {
        surface: "space:mercury_regolith",
        thickness: 0,
        foundation: "space:mercury_regolith"
    },
    caves: [
        {
            height_frequency: 0.03,
            height_octaves: 2,
            height_persistence: 0.5,
            size_frequency: 0.06,
            size: 16,
            fade: 16,
            threshold: new Map([
                [0, 0],
                [0.6, 0],
                [0.7, 12],
                [1, 16]
            ])
        },
        {
            height_frequency: 0.015,
            height_octaves: 3,
            height_persistence: 0.75,
            size_frequency: 0.3,
            fade: 8,
            threshold: new Map([
                [0, 0],
                [0.45, 0],
                [0.5, 8],
                [0.55, 8],
                [0.6, 0],
                [1, 0]
            ])
        }
    ],
    ores: [],
    features: []
}




let colors = ["white", "orange", "yellow", "brown", "red"]
let colors_y = [];
for (let i = 0; i < 16; i++) {
    colors_y.push(pick(colors));
}


let dems = [
    {
        name: "TEST1",
        location: {
            x: 0,
            z: 0
        },
        height: 64,
        size: 64,
        noise: [
            {
                frequency: 0.03,
                octaves: 1,
                persistence: 1,
                amplitude: 24
            }
        ],
        functions: [],
        materials: {
            surface: "minecraft:stone",
            thickness: 0,
            foundation: "minecraft:stone"
        },
        caves: [],
        ores: [],
        features: []
    },
    {
        name: "TEST2",
        location: {
            x: 0,
            z: 0
        },
        height: 64,
        size: 64,
        noise: [
            {
                frequency: 0.07,
                octaves: 2,
                persistence: 0.5,
                amplitude: 16
            }
        ],
        functions: [],
        materials: {
            surface: "minecraft:gravel",
            thickness: 3,
            foundation: "minecraft:stone"
        },
        caves: [],
        ores: [],
        features: []
    },
    {
        name: "TEST3",
        location: {
            x: 0,
            z: 0
        },
        height: 32,
        size: 64,
        noise: [
            {
                frequency: 0.05,
                octaves: 2,
                persistence: 0.5,
                amplitude: 16,
                step: 4
            }
        ],
        functions: [
            (console, x, y, z) => {
                for (let i = 0; i < Math.ceil((y - 32) / 4); i++) {
                    let height = y - i * 4;
                    let color = colors_y[Math.ceil((height - 32) / 4)];
                    if (color) {
                        console.run(`fill ${x} ${height} ${z} ${x} ${height - 3} ${z} stained_hardened_clay ["color": "${color}"]`)
                    } else {
                        console.run(`fill ${x} ${height} ${z} ${x} ${height - 3} ${z} sand ["sand_type": "red"]`)
                    }

                }
            }
        ],
        materials: {
            surface: `minecraft:sand ["sand_type": "red"]`,
            thickness: 4,
            foundation: "minecraft:hardened_clay"
        },
        caves: [],
        ores: [],
        features: []
    },
    {
        name: "TEST4",
        location: {
            x: 0,
            z: 0
        },
        height: 64,
        size: 64,
        noise: [
            {
                frequency: 0.05,
                octaves: 2,
                persistence: 0.5,
                amplitude: 16
            },
            {
                frequency: 0.05,
                octaves: 2,
                persistence: 0.5,
                amplitude: 128,
                influence: new Map([
                    [0, 0],
                    [0.5, 0],
                    [0.7, 0.3],
                    [1, 1]
                ])
            },
        ],
        functions: [
            (console, x, y, z) => {
                if (y > 112) {
                    let depth = y - 112;
                    console.run(`fill ${x} ${y} ${z} ${x} ${112 - depth} ${z} air`)
                    if (depth >= 4) {
                        console.run(`fill ${x} ${108} ${z} ${x} ${112 - depth} ${z} lava`)
                    }
                } else if (y <= 70) {
                    console.run(`fill ${x} ${y} ${z} ${x} 70 ${z} lava`)
                }
            }
        ],
        materials: {
            surface: "minecraft:netherrack",
            thickness: 0,
            foundation: "minecraft:netherrack"
        },
        caves: [],
        ores: [],
        features: []
    },
    {
        name: "TEST5",
        location: {
            x: 0,
            z: 0
        },
        height: 64,
        size: 64,
        noise: [
            {
                frequency: 0.01,
                octaves: 2,
                persistence: 0.5,
                amplitude: 32
            }
        ],
        functions: [
        ],
        materials: {
            surface: `minecraft:calcite`,
            thickness: 16,
            foundation: "minecraft:tuff"
        },
        caves: [],
        ores: [],
        features: []
    },
    {
        name: "TEST6",
        location: {
            x: 0,
            z: 0
        },
        height: 64,
        size: 64,
        noise: [
            {
                frequency: 0.06,
                octaves: 3,
                persistence: 0.5,
                amplitude: 32
            }
        ],
        functions: [
        ],
        materials: {
            surface: `minecraft:grass`,
            thickness: 1,
            foundation: "minecraft:dirt"
        },
        caves: [],
        ores: [],
        features: []
    },
    {
        name: "TEST7",
        location: {
            x: 0,
            z: 0
        },
        height: 64,
        size: 64,
        noise: [
            {
                frequency: 0.08,
                octaves: 3,
                persistence: 0.5,
                amplitude: 16
            }
        ],
        functions: [
            (console, x, y, z) => {
                console.run(`fill ${x} 0 ${z} ${x} ${128 - y} ${z} air`)
                if (Math.random() < 0.25) {
                    console.run(`setblock ${x} ${Math.floor(Math.random() * 16) + y} ${z} minecraft:stained_glass ["color": "orange"]`)
                }
            }
        ],
        materials: {
            surface: `minecraft:stained_glass ["color": "orange"]`,
            thickness: 0,
            foundation: `minecraft:stained_glass ["color": "orange"]`
        },
        caves: [],
        ores: [],
        features: [],
        ignore_bedrock: true
    },
    {
        name: "TEST8",
        location: {
            x: 0,
            z: 0
        },
        height: 0,
        size: 64,
        noise: [
            {
                frequency: 0.05,
                octaves: 1,
                persistence: 0.5,
                amplitude: 64
            }
        ],
        functions: [
            (console, x, y, z) => {
                if (y <= 24) {
                    console.run(`fill ${x} ${y} ${z} ${x} ${48 - y} ${z} end_stone`)
                } else if (y >= 40) {
                    console.run(`fill ${x} ${112 - y} ${z} ${x} ${32 + y} ${z} end_stone`)
                }
            }
        ],
        materials: {
            surface: `minecraft:air`,
            thickness: 0,
            foundation: `minecraft:air`
        },
        caves: [],
        ores: [],
        features: [],
        ignore_bedrock: true
    }
]

let loc1 = { x: 0, y: 0, z: 0 };
let rot1 = { x: 0, y: 0 };
let loc2 = { x: 0, y: 0, z: 0 };
let rot2 = { x: 0, y: 0 };
let runTick = 0;
let duration = 0;
let tgt;

function lerp(t, a1, a2) {
    return a1 + t * (a2 - a1);
}

//it's debug thing.
let noisyThing;
mc.world.beforeEvents.chatSend.subscribe((eventData) => {
    var player_name = eventData.sender.name
    var player = eventData.sender
    var args = eventData.message.split(" ")
    if (args[0].charAt(0) == "!") {
        eventData.cancel = true
        if (args[0] == "!test") {
            player.runCommandAsync("loot give @s loot rocket");
        } else if (args[0] == "!gen") {
            let block = (args[4] == "clear") ? "air" : "space:moon_stone"
            args[1] = parseFloat(args[1])
            args[2] = parseFloat(args[2])
            args[3] = parseFloat(args[3])
            player.runCommandAsync(`tellraw @a {"rawtext":[{"text":"${args[1]} ${args[2]} ${args[3]}"}]}`)
            for (let y = 0; y < 64; y++) {
                for (let x = 0; x < 64; x++) {
                    let noise = perlin.Noise2D(x * args[1], y * args[1]);
                    noise += 1.0;
                    noise *= 0.5;
                    let height = Math.round(args[2] * noise) + args[3];
                    player.runCommandAsync(`fill ~${x} 0 ~${y} ~${x} ${height} ~${y} ${block}`)
                }
            }
        } else if (args[0] == "!gen3") {
            args[1] = parseFloat(args[1])
            args[2] = parseFloat(args[2])
            for (let y = 0; y < 64; y++) {
                for (let x = 0; x < 64; x++) {
                    for (let z = 0; z < 64; z++) {
                        let noise = perlin.Noise3D(x * args[1], y * args[1], z * args[1]);
                        noise += 1.0;
                        noise *= 0.5;
                        if (args[3] == "old") {
                            if (noise > args[2]) {
                                player.runCommandAsync(`setblock ~${x} ~${z} ~${y} space:moon_stone`)
                            }
                        } else {
                            if (noise > args[2]) {
                                let givenBlock = player.dimension.getBlock(new BlockLocation(player.location.x + x, player.location.y + z, player.location.z + y))
                                givenBlock.setType(BlockTypes.amethystBlock);
                            }
                        }
                    }
                }
            }
            player.runCommandAsync(`say всё готово`)
        } else if (args[0] == "!bt") {
            let givenBlock = player.dimension.getBlock(new BlockLocation(player.location.x, player.location.y, player.location.z))
            givenBlock.setType(BlockTypes.amethystBlock);
        } else if (args[0] == "!octgen") {
            let block = (args[6] == "clear") ? "air" : "space:moon_stone"
            args[1] = parseFloat(args[1])
            args[2] = parseFloat(args[2])
            args[3] = parseFloat(args[3])
            args[4] = parseFloat(args[4])
            args[5] = parseFloat(args[5])
            player.runCommandAsync(`tellraw @a {"rawtext":[{"text":"${args[1]} ${args[2]} ${args[3]}"}]}`)
            for (let y = 0; y < 64; y++) {
                for (let x = 0; x < 64; x++) {
                    let noise = perlin.OctaveNoise(x * args[1], y * args[1], args[4], args[5]);
                    noise += 1.0;
                    noise *= 0.5;
                    let height = Math.round(args[2] * noise) + args[3];
                    player.runCommandAsync(`fill ~${x} 0 ~${y} ~${x} ${height} ~${y} ${block}`)
                }
            }
        } else if (args[0] == "!old") {
            generator.createPlanet(moon, player, false, 'moonLoaded')
        } else if (args[0] == "!moon") {
            generator.load(moon, player)
        } else if (args[0] == "!venus") {
            generator.load(venus, player)
        } else if (args[0] == "!mars") {
            generator.load(mars, player)
        } else if (args[0] == "!mercury") {
            generator.load(mercury, player)
        } else if (args[0] == "!clear") {
            generator.load({
                name: "planet.clear.name",
                location: {
                    x: Math.floor(player.location.x / 1024) * 1024,
                    z: Math.floor(player.location.z / 1024) * 1024
                },
                size: 256,
                height: 200,
                noise: {
                    frequency: 0.01,
                    octaves: 1,
                    persistence: 1,
                    amplitude: 1
                },
                materials: {
                    surface: "minecraft:air",
                    thickness: 0,
                    foundation: "minecraft:air"
                },
                caves: [
                ],
                ores: [],
                features: []
            }, player)
        } else if (args[0] == "!dp") {
            for (let i = 0; i < 4; i++) {
                generator.queue.push({ source: player, command: `fill 0 ${31 * i} 0 31 ${0 + 31 * (i + 1)} 31 air` })
                generator.queue.push({ source: player, command: `fill 32 ${31 * i} 0 63 ${0 + 31 * (i + 1)} 31 air` })
                generator.queue.push({ source: player, command: `fill 0 ${31 * i} 32 31 ${0 + 31 * (i + 1)} 63 air` })
                generator.queue.push({ source: player, command: `fill 32 ${31 * i} 32 63 ${0 + 31 * (i + 1)} 63 air` })
            }
            generator.load(dems[parseInt(args[1]) - 1], player)
        } else if (args[0] == '!p1') {
            loc1 = player.location;
            rot1 = player.getRotation();
            player.runCommandAsync(`say ${loc1} ${rot1}`)
        } else if (args[0] == '!p2') {
            loc2 = player.location;
            rot2 = player.getRotation();
            player.runCommandAsync(`say ${loc2} ${rot2}`)
        } else if (args[0] == '!start') {
            runTick = mc.system.currentTick + 32;
            duration = args[1] * 20
            tgt = player;
        } else if (args[0] == '!noise') {
            if (noisyThing) {
                mc.system.clearRun(noisyThing);
                noisyThing = undefined;
            } else {
                noisyThing = mc.system.runInterval(() => {
                    let n = generator.noiseArray[Math.floor(player.location.x)][Math.floor(player.location.z)];
                    player.runCommandAsync(`title @s actionbar noise: ${n}`)
                }, 20)
            }
        } else {
            player.runCommandAsync("tellraw @s {\"rawtext\":[{\"text\":\"§cНеизвестная команда\"}]}");
        }
    }
});

mc.system.runInterval(() => {
    if (runTick == 0 || runTick > mc.system.currentTick) return;
    if (mc.system.currentTick - runTick > duration) {
        runTick = 0;
        return;
    };
    let t = (mc.system.currentTick - runTick) / duration;
    let loc = { x: lerp(t, loc1.x, loc2.x), y: lerp(t, loc1.y, loc2.y), z: lerp(t, loc1.z, loc2.z) };
    let rot = { x: lerp(t, rot1.x, rot2.x), y: lerp(t, rot1.y, rot2.y) };
    tgt.teleport(loc, tgt.dimension, rot.x, rot.y);
}, 1)