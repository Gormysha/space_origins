import * as mc from '@minecraft/server';

export function add(v1, v2) {
    return new mc.Vector(v1.x + v2.x, v1.y + v2.y, v1.z + v2.z);
}