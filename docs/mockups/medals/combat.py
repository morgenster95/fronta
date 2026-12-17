# Bojové medaile za zranění a zabití (17. 12.): černá/stříbrná/zlatá a bronz/stříbro/zlato, obě strany.
# python3 docs/mockups/medals/combat.py  →  web/public/assets/medals/combat/<id>-<heg|con>.png (15×23, stejný styl jako medals.py)
import os
src = open('/home/user/fronta/docs/mockups/medals/medals.py').read()
exec(src[:src.index('SET = [')])
METAL['gold2'] = (9, 22, 22, 21, 19)
out = R + 'web/public/assets/medals/combat/'; os.makedirs(out, exist_ok=True)
WOUND = [('wound-2', 'bronze', 19), ('wound-5', 'silver', 19), ('wound-10', 'gold2', 19)]
KILL = [('kill-3', 'bronze', 19), ('kill-6', 'silver', 19), ('kill-10', 'gold2', 19)]
for mid, metal, sc in WOUND:   # zranění: ovál s přilbou (Hegemonie) / kulatý štítek (Concord), rezavá stuha
    medal(H_RIB['rust'], oval, metal, 'helmet_h', sc).save(out + f'{mid}-heg.png')
    medal(C_RIB['rust'], small_disc, metal, 'helmet_c', sc).save(out + f'{mid}-con.png')
for mid, metal, sc in KILL:    # zabití (17. 12., uživatel): železný kříž (Hegemonie) a hvězda (Concord)
    medal(H_RIB['iron'], cross, metal, 'dot', sc).save(out + f'{mid}-heg.png')
    medal(C_RIB['iron'], star(5, 6.5, 3.1, 1.3), metal, None, 1).save(out + f'{mid}-con.png')
print('ok')
