mkdir -p zz/way
for s in ${WAYS:-city:van_in:12.6 city:van_off:8.1 cloud:van_in:12.6 cloud:van_off:8.1 snow:van_in:12.6 snow:van_off:8.1 dawn:van_in:11.4 dawn:van_off:7.4 quay:van_off:7.4}; do
IFS=: read p q e <<< "$s"; echo "== $p $q"
JS="const PL='$p';$(cat zz/js.txt)" node dev/vanway.mjs $p $q 0 $e .1 2>&1 | cut -c1-260 | head -40
done
