#!/bin/sh
# Made-up agent output for the preview picture. Not a real session.
clear
printf '\033[2m>\033[0m find out why checkout.spec flakes\n\n'
printf '\033[32m*\033[0m Read e2e/checkout.spec.ts\n'
printf '\033[32m*\033[0m Grep "waitForTimeout"  \033[2m6 matches\033[0m\n'
printf '\033[33m*\033[0m The spec sleeps 500ms instead of\n  waiting for the cart request.\n'
printf '\033[32m*\033[0m Edit e2e/checkout.spec.ts\n'
printf '  \033[31m- await page.waitForTimeout(500)\033[0m\n'
printf '  \033[32m+ await cart.waitForResponse()\033[0m\n\n'
printf '\033[33m?\033[0m Run pnpm e2e checkout ten times to be sure it holds?\n'
exec sleep 900
