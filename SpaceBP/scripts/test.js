import * as mc from "@minecraft/server";
import * as ui from "@minecraft/server-ui";

mc.world.events.beforeItemUse.subscribe((eventData) => {
    if (eventData.item.typeId == 'minecraft:diamond') {
        let form = new ui.ActionFormData();
        form.title('test').body('test').button('test');
        form.show(eventData.source)
    }
})