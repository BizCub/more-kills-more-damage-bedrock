import { EntityDamageCause, Player, world } from "@minecraft/server";

const killsKey = "bizcub:mob_kills";

function getKills(player: Player) {
    const kills = player.getDynamicProperty(killsKey);
    return typeof kills === "number" ? kills : 0;
}

world.afterEvents.entityDie.subscribe(({ deadEntity, damageSource }) => {
    if (deadEntity instanceof Player || !deadEntity.isValid) return;

    const attacker = damageSource.damagingEntity;
    const projectile = damageSource.damagingProjectile;
    const killer = attacker instanceof Player ? attacker
        : projectile?.isValid ? projectile.getComponent("minecraft:projectile")?.owner : undefined;

    if (!(killer instanceof Player) || !killer.isValid) return;
    if (!deadEntity.getComponent("minecraft:type_family")?.hasTypeFamily("mob")) return;

    killer.setDynamicProperty(killsKey, getKills(killer) + 1);
});

world.beforeEvents.entityHurt.subscribe(event => {
    const { cause, damagingEntity } = event.damageSource;
    if (cause !== EntityDamageCause.entityAttack || event.damage <= 0) return;
    if (!(damagingEntity instanceof Player) || !damagingEntity.isValid) return;

    const kills = getKills(damagingEntity);
    if (kills > 0) event.damage += kills / 5;
});
