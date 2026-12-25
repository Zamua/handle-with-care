#!/bin/sh
# the whole project, history included, into the project's folder: it outlives this machine
git bundle create /tmp/hwc.bundle --all 2>/dev/null; cp /tmp/hwc.bundle /mnt/project-files/handle-with-care/repo.bundle
cp DESIGN.md /mnt/project-files/handle-with-care/DESIGN.md; ls -la /mnt/project-files/handle-with-care/
