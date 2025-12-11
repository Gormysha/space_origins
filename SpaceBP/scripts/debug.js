import * as mc from "@minecraft/server";
import * as ui from '@minecraft/server-ui';

let biuo = 0;

mc.world.beforeEvents.itemUseOn.subscribe((evt) => {
    if (Date.now() < biuo) return;
    biuo = Date.now() + 500

    mc.system.run(() => {
    if (evt.itemStack.typeId == 'minecraft:diamond') {
        let form = new ui.ActionFormData().title('just ui').button('click to enter');
        form.show(evt.source);
    } else if (evt.itemStack.typeId == 'minecraft:emerald') {
        let form = new ui.ActionFormData().title('pss_moon').button('1').button('2').button('disabled').button('4').body('planet_selection.moon.description');
        form.show(evt.source);
    }
    })
})