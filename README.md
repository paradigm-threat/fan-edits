# Ari's Movie Fan Edit Project Files

This repo contains my collection of fan edits of various movies most of which I've watched countless times.
I felt like I know the movies so well at this point, including their cringe moments, that it was time to start making
my own edits. After all, I do plan to keep watching these movies until I die, right? Not to mention, I'd rather show 
this version to a friend or relative than the original (and force them to sit through some awful scenes). 
I am also making a small collection of 'kid friendly' cuts which remove all negative/questionable/horrific scenes entirely. 

## There are no copyrighted files in this repo
This repo only contains KDENLive project files. No media files are contained within the project files. 
No links are given to any copyright or pirated content. No clues are given as to how to find those links either.
I have one or more legitimate copies of every movie I edit. I'm hoping those who view my edits do as well.
Reminder: **We paid for all of this**. 
None of these movies would even exist had we not paid full price for them in the past.
They belong to **us**. 

## Steps to render a movie edit from this repo
1. Grab your legal copy of the movie's DVD/Blu-ray
2. Use Handbrake or similar to rip a copy of your movie to a file (preferably x265/mp4)
3. Open KDENLive (free/open source editor) and load up the appropriate `.kdenlive` file. 
   Make sure to include any additional files. Sometimes OST songs or sound effects are required in the project file.
4. Optionally make your own changes and then, render the Fan Edit!

## Maintainers: seeding video on IPFS (Flashback Repository)

The public site catalogs renders on **IPFS**, not in Git. Git only stores `.relay/assets/**/*.ipfs` stubs and `assets.manifest.json`. The Relay fleet does **not** cache movie files — seed on a workstation; APK/browser pull CIDs from the swarm. **Now showing** titles are manually uploaded on the host. End-to-end ingest, local pin, publish: **[IPFS-SEEDING.md](IPFS-SEEDING.md)**.

**Media root** (UnixFS DAG of all thin media) lives in `assets.manifest.json` → `mediaRoot`, and is mirrored in tip file `IPFS_ROOT`:

`bafybeid7zmxfovcgpebtalojong2fw5nc7hnle2bxh2g7ihu74sbfigoya`

Inspect: [cid.ipfs.tech](https://cid.ipfs.tech/#bafybeid7zmxfovcgpebtalojong2fw5nc7hnle2bxh2g7ihu74sbfigoya).

## Android

The Flashback APK loads this site from `https://flashbackrepository.org`. It does not ship the client hook or the movies. A second, generic Relay APK can open any Relay origin and is the one with the server list and shell settings. Goals, flavors, offline saves, and the 24h hook reload: **[docs/ANDROID_APK.md](docs/ANDROID_APK.md)**.

## Current list of completed Fan Edits:

[2012 (2009) - Salvation](/FanMixes/2012%20(2009)%20-%20Salvation "2012 (2009) - Salvation")

[Alien Resurrection (1997) - UnJossed](/FanMixes/Alien%20Resurrection%20(1997)%20-%20UnJossed "Alien Resurrection (1997) - UnJossed")

[Congo (1995) - Adult Supervision](/FanMixes/Congo%20(1995)%20-%20Adult%20Supervision "Congo (1995) - Adult Supervision")

[Final Fantasy (2001) - The Phantom Menace](/FanMixes/Final%20Fantasy%20(2001)%20-%20The%20Phantom%20Menace "Final Fantasy (2001) - The Phantom Menace")

[Fried Green Tomatoes (1991) - No Frank Bennett](/FanMixes/Fried%20Green%20Tomatoes%20(1991)%20-%20No%20Frank%20Bennett "Fried Green Tomatoes (1991) - No Frank Bennett")

[Matrix Reloaded (2003) - Unlinked](/FanMixes/Matrix%20Reloaded%20(2003)%20-%20Unlinked "Matrix Reloaded (2003) - Unlinked")

[Matrix Revolutions (2003) - Unlinked](/FanMixes/Matrix%20Revolutions%20(2003)%20-%20Unlinked "Matrix Revolutions (2003) - Unlinked")

[Ninja Scroll (1993) - Minor Damage](/FanMixes/Ninja%20Scroll%20(1993)%20-%20Minor%20Damage "Ninja Scroll (1993) - Minor Damage")

[Riddick (2013) - Unjinxed](/FanMixes/Riddick%20(2013)%20-%20Unjinxed "Riddick (2013) - Unjinxed")

[Silent Hill (2006) - Nay Tomorrow](/FanMixes/Silent%20Hill%20(2006)%20-%20Nay%20Tomorrow "Silent Hill (2006) - Nay Tomorrow")

[Sonic (2020) - DeSchwartzed](/FanMixes/Sonic%20(2020)%20-%20DeSchwartzed "Sonic (2020) - DeSchwartzed")

[Sonic 2 (2022) - DeSchwartzed](/FanMixes/Sonic%202%20(2022)%20-%20DeSchwartzed "Sonic 2 (2022) - DeSchwartzed")

[Sonic 3 (2024) - DeSchwartzed](/FanMixes/Sonic%203%20(2024)%20-%20DeSchwartzed "Sonic 3 (2024) - DeSchwartzed")

[Terminator 3 (2003) - Brass Monkey](/FanMixes/Terminator%203%20(2003)%20-%20Brass%20Monkey "Terminator 3 (2003) - Brass Monkey")

[The Chronicles Of Riddick (2004) - Fry's Edition](/FanMixes/The%20Chronicles%20Of%20Riddick%20(2004)%20-%20Fry's%20Edition "The Chronicles Of Riddick (2004) - Fry's Edition")

[The Day After Tomorrow (2004) - Yuppocolypse](/FanMixes/The%20Day%20After%20Tomorrow%20(2004)%20-%20Yuppocolypse "The Day After Tomorrow (2004) - Yuppocolypse")

[War of the Worlds (2005) - Family Therapy](/FanMixes/War%20of%20the%20Worlds%20(2005)%20-%20Family%20Therapy "War of the Worlds (2005) - Family Therapy")

## Distribution

**Own the original first.** This catalog is not a substitute for buying (or buying used) the studio release.

Flashback’s non-negotiable line: free, non-commercial, ownership-gated fan edits are not a demonstrated revenue substitute for studio sales — cognizable fair-use market harm is **substitution**, and for noncommercial use that harm must be **shown**, not presumed (*Sony*, *Campbell*; full write-up in [`content/motivation.md`](content/motivation.md) and [`content/legal.md`](content/legal.md)). Commercial filtering businesses (CleanFlicks, VidAngel) and crowdfunded franchise films (Axanar) are a different fact pattern. This is a project position, not a courtroom guarantee.

Feature bytes ride **IPFS** (catalog on the site / Relay); ask in private message on any social network if you need a seed pointer — and only after you own the source.

## Automatic download request

The only way to get download links is to email **ari@asu.edu** with this exact subject
(or use the form at [flashbackrepository.org/request](https://flashbackrepository.org/request)):

[Request: Flashback FanEdit Downloads](mailto:ari@asu.edu?subject=Request:%20Flashback%20FanEdit%20Downloads)

Gmail sends one auto-reply with the shared Drive library. See `gmail/README.md` for the filter setup.

## How to make Chrome open the "mailto" links in Gmail Desktop
Step 1: Enable your Gmail protocols. 
Click the triple-dot menu in the upper-right corner and select Settings. 
In the sidebar, select Privacy and security. 
Click Site settings. 
Open Additional permissions. 
Click Protocol handlers. 
Enable Sites can ask to handle protocols. 


Step 2: Allow links to open in Gmail. 
Open Gmail.com in a separate tab. Important to use JUST gmail.com. 
In the address bar, click on the double diamonds. 
When you see “Allow mail.google.com to open all links?”, click Allow. 
Now the email links should open a pre-filled email for you to simply hit send.


## How to open the "mailto" links in Windows 10:

Set Default App by Protocol:
Go to Start > Settings > Apps > Default apps.
Scroll down and click Choose default apps by protocol.
Find the MAILTO protocol and set its handler to Google Chrome. 

## How to open the "mailto" links in Firefox:

Adjust Application Settings:
Open the Firefox menu and go to Options or Preferences.
Navigate to the Applications section.
Find mailto in the list and select Use Gmail from the dropdown menu.


## Banned from fanedit.org (2026)

[fanedit.org](https://fanedit.org/) never states ban or shadowban reasons. The pose is “we’re just curating inappropriate comments.” In practice they **archive entire projects** over **two words** in a description — soft erasure dressed as manners. Wikipedia’s predictive-programming pages were deleted in **2015** and again around **2020** (peak cancel-culture years); that scrub set the trap for anyone who still used the term and never saw an unposted kill-list. Last thing I told them: **post your rules**. Disingenuous end to end; I conclude the venue is **mostly industry-agent run**.

Public catalog: [flashbackrepository.org](https://flashbackrepository.org/). Full analysis on the site **Why** page and [home blog](content/blog/2026-10-15-fanedit-org-ban.md).

## Banned from /r/FanEdit Subreddit for accusation of piracy.

Within the 2nd day of posting my fanedits I got perm banned, and they won't let me appeal. 
I can prove my copies weren't pirated. In fact I discuss buying the Spiritual Edition DVD from Ebay, which is allowed.
The deletion of my Sonic Trilogy edit was so blatant I had to wonder if they admins were doing the bidding of the hecklers, 
since they followed the heckler's extreme interpretation of racism in hollywood movies as some kind of conspiracy theory.
But this ban over piracy without asking me for a copy or checking with me at all is more than blatant - 
it's systematic, like the Combine-style destruction of Gaza. Alrighty then!
Now I see how locked-down the forum/discord/reddit channels are.
I figure there are industry agents at work here. I don't think that's much of a conspiracy really.
As hollywood continues to get worse, they are more afraid that we will eventually compete with them.
They don't even want us making edits. That much is clear. 


Your post from fanedits was removed
r/fanedits•Mod mail
This is a private conversation between you and the moderators of r/fanedits. Note: There might be delays between responses.
Today
12:44 PM

Your post from fanedits was removed because of: '💼 Political / Religious Topics'

Hi u/Future-Ad756, Thank you for engaging with /r/fanedits. This subreddit is for discussing fanedits. Political or religious commentary about any party or ideology is considered off topic. Have a great day and happy editing and watching!
Original post: /r/fanedits/comments/1nrudqr/sonic_trilogy_deschwartzed/
Future-Ad756
1:50 PM
There was absolutely zero political/religious commentary in my post. Please review.

1:56 PM
Political topics include accusations of racism and other conspiracy theory based views.

Future-Ad756
1:58 PM
I didn't mention any racism or conspiracy thories. Can you please review the OP?
I linked to another movie subreddit. I didn't actually say anything about it myself.
Now why didn't you just ask me to remove the link to the subreddit? Wouldn't that have been much easier than deleting my post? I had 5 people who wanted links
Also why aren't you doing anything about the hecklers? I got attacked and you deleted my post. Are you the same person?

1:59 PM
Your edit decisions clearly state they are accusations of racism on the part of the lead actor. Your linking to conspiracy theory sites is a promotion of such. This subreddit does not support or allow such.

Future-Ad756
2:00 PM
So then I should just remove one sentence right?
Since that is your interpretation of accusations of racism and not anything specified in the rule list.
Bottom line, can I repost it without the subreddit liin or not?
*link

2:01 PM
No, mods did not comment on your post. If you feel you are being attacked, please use the report button and report comments and users for harassment.

Also, please do not argue with mods regarding the rules and guidelines of the subreddit.

Future-Ad756
2:01 PM
Can I repost the fanedit?

2:02 PM
No, because your project violates our subreddit guidelines.

Future-Ad756
2:03 PM
I'm posting another movie. If you do this again to me I will have documented everything, so you're warned. I will not post any links to other subreddits or any such, and we'll see what you do

2:04 PM
You have been temporarily muted from r/fanedits. You will not be able to message the moderators of r/fanedits for 3 days




r/fanedits
MOD
10:43 PM
Hello, You have been permanently banned from participating in /r/fanedits because your post violates this community's rules. You won't be able to post or comment, but you can still view and subscribe to it.

Note from the moderators:

Banned for using pirated sources

If you have a question regarding your ban, you can contact the moderator team by replying to this message.

Reminder from the Reddit Admin team: If you use another account to circumvent this community ban, that will be considered a violation of the Reddit Rules and may result in your account being banned from the platform as a whole.
