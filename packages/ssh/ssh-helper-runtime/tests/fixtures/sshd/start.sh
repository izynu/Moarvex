#!/bin/sh
set -eu
ssh-keygen -q -t ed25519 -N '' -f /etc/ssh/ssh_host_ed25519_key
install -d -m 700 -o moa -g moa /home/moa/.ssh
install -m 600 -o moa -g moa /fixture-key.pub /home/moa/.ssh/authorized_keys
install -d -m 700 -o moa -g moa /home/moa/workspace
exec /usr/sbin/sshd -D -e -f /etc/ssh/sshd_config
