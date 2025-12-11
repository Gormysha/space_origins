import './perlin.js'
import './planets.js'
import './generator.js'
import './loading.js'
//import './test.js'
//import './launchpad.js'
import './fuel.js'
import './debug.js'
import './api/database.js'
//import './travel.js'
import './quick_noise.js'

import { system } from "@minecraft/server"

system.beforeEvents.watchdogTerminate.subscribe(event => {
    event.cancel = true
})