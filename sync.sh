#!/bin/sh
# the whole project, history included, into the project's folder: it outlives this machine
git bundle create /tmp/hwc.bundle --all 2>/dev/null; cp /tmp/hwc.bundle /mnt/project-files/handle-with-care/repo.bundle
mkdir -p /mnt/project-files/handle-with-care/public; cp public/*.bin /mnt/project-files/handle-with-care/public/; cp DESIGN.md /mnt/project-files/handle-with-care/DESIGN.md; ls -la /mnt/project-files/handle-with-care/
