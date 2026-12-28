# The three places where something goes wrong, as they are until their parts are built: a small fight each, then a bolt. Each part replaces its own block here by a file of its own
def waves_(zone, y, L):
    for t, x, z, w_ in L: foe(t, x, y, z, 0, zone, w_)
if not os.path.exists(HERE + '/dawn_parts/stack.py'):
    E_('zone', -74, 11, -52, id='market', size=[19, 8, 18], music='fight'); waves_('market', 11, (('packer', -80, -60, 0), ('packer', -76, -45, 0), ('mover', -84, -50, 0), ('lifter', -80, -58, 1), ('packer', -66, -44, 1), ('drone', -70, -60, 1)))
    E_('valve', -74, 11.02, -45.6, 180, id='lamps_market', lamps='market', after='market')
if not os.path.exists(HERE + '/dawn_parts/carry.py'):
    E_('zone', -153, 30, -4, id='hill', size=[15.4, 8, 17], music='fight'); waves_('hill', 30, (('packer', -150, -14, 0), ('packer', -156, -12, 0), ('mover', -146, 6, 0), ('lifter', -158, 4, 1), ('mover', -148, -14, 1), ('drone', -150, 6, 1)))
    E_('valve', -140, 30.02, -4, 90, id='lamps_hill', lamps='hill', after='hill')
if not os.path.exists(HERE + '/dawn_parts/lamp.py'):
    E_('zone', 78, 6.2, 52, id='rock', size=[15, 8, 11], music='fight'); waves_('rock', 6.2, (('packer', 74, 48, 0), ('packer', 84, 50, 0), ('mover', 86, 46, 0), ('lifter', 86, 54, 1), ('mover', 70, 52, 1), ('drone', 78, 48, 1)))
    E_('valve', 78, 6.22, 53, 180, id='lamps_rock', lamps='rock', after='rock')
for x, y, z, a, r_, k in ((-52, 11, -64, 0, (3, 1), 'wwsw'), (-92, 11, -44, 90, (2, 1), 'wwa'), (-137, 30, 14, 0, (3, 1), 'wwaw'), (90, 6.2, 47, 40, (3, 2), 'wwsaw'), (-47, 3.2, 11.6, 0, (3, 2, 1), 'wwwasw'), (-23, 3.2, 14, 90, (2, 1), 'wsa')): crates_(x, y, z, a, r_, k)
