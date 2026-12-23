const chapters=['Are you there?','Reception','Last train','The dining car','Stellar','Maintenance','Good morning, Papa','Night shift','Five more minutes','His room','The archive']
const endings=['A White Lie','Five More Minutes','Maintenance Complete','He Came Back','Please Remember Us','Good Morning, Papa']
const memories={coffee:'A ring in the wood',ticket:'Ticket home',log:'Yesterday, 01:12',copies:'The other window',glasses:'A loose screw',voice:'Morning, part I',heard:'Morning, part II',letter:'Later.txt'}
// Chapter, camera, speaker, subtitle, destination or branches, on-screen signal, cue.
const story={
wake:[0,-1,'','You move the mouse. A second pointer follows.',[
 ["Stop moving.",'still'],["Who's there?",'reply'],["I'm looking for iammr9.",'owner']
],'┌─ VISITOR 000000 ─────┐\n│   >_           >_    │\n└──────────────────────┘'],
still:[0,-1,'','The other pointer keeps going. It clicks a spot just below the bottom of the screen.','desk','> OPEN RECEPTION'],
reply:[0,-1,'a','Shh. He does voices.','desk'],
owner:[0,-1,'a','So are we. Come in. Quickly.','desk'],
desk:[1,0,'a',"Give me your wrist a second.",[
 ['Let her take my pulse.','hand','hand'],["Where am I?",'place'],["Is that coffee fresh?",'cup','coffee']
]],
hand:[1,0,'a',"Oh, thank God. A pulse.\nKeep your hands off the guest book, all right?",'name'],
place:[1,0,'a',"You know when he gets bored with something and closes the window?\nThis is where it goes.",'name'],
cup:[1,0,'a',"He likes it hot. He used to sit up till four or five, working on us.",'cup2'],
cup2:[1,0,'','She lifts the cup. The ring underneath goes all the way through the desk.','name','01:00   ONE COFFEE\n01:00   ONE COFFEE\n01:00   ONE COFFEE','peek'],
name:[1,0,'a',"My sister brings in the strays. I find room for them. He got further with us than he did with most, so … here we are.",[
 ["What do I call you?",'hexA','nameA'],["Can you get me out?",'warn']
]],
hexA:[1,0,'a',"48 45 20 46 4F 52 47 4F 54\nSorry. I can hear it coming out wrong.",'warn'],
warn:[1,0,'a',"Take the train. If you see me in the hall, look through my glasses first.\nCan you see my eyes?",'warn2'],
warn2:[1,0,'a',"Good. That's me.",'platform','','flick'],
platform:[2,1,'','A girl in a white beret draws a mouth on a passenger’s blank face. She rubs it out and tries again.','blue'],
blue:[2,1,'b',"He wants to go home. I gave him a smile and he tore his ticket up. Fair enough.",'walk'],
walk:[2,1,'','Find the three scraps. Walk with ← → or tap the platform.','@walk'],
ticket:[2,1,'b',"He only built one station. Look, the bit where you write the destination is still blank.",[
 ['Write “Home”.','homeward','ticket'],['Write the name of this station.','loop'],["What's your name?",'hexB','nameB']
]],
hexB:[2,1,'b',"54 4F 20 4E 41 4D 45 20 55 53\nMine goes right after hers. Cute, huh?",'ticket'],
homeward:[2,1,'','He taps the window twice, waits, then taps once more. The mouth stays on the glass as the train pulls away.','knock','● ●     ●','knock'],
knock:[2,1,'b',"Two, then one. That's our knock. If you ever hear it, let him in.",'kitchen'],
loop:[2,1,'','Two passengers sit on the bench now. Each has half a smile.','kitchen','','peek'],
kitchen:[3,1,'','In the dining car a cook ladles steam onto a plate. Something under the lid chews.','dishes','OTHERWORLD RESTAURANT\nORDERS    18,442\nRECIPES        0'],
dishes:[3,2,'b',"Hear that? It's using my mouth.\nHang on. Can you still hear me?",[
 ['Separate the two tracks.','log','log'],['Erase the damaged track.','erase','erase'],['Call her sister.','aid','aid']
],'TRACK 01   COLLECTOR\nTRACK 01   COLLECTOR','flick'],
log:[3,2,'','Under the chewing, a recording of him at his desk. “Yeah, I know they’re still running. I’ll check tomorrow.”','stellar','YESTERDAY    01:12'],
erase:[3,2,'x',"Thanks. She fits now.",'stellar','','peek'],
aid:[3,2,'a',"I'll untangle them. Take her with you. And if she asks, I'm right behind you.",'stellar'],
stellar:[4,2,'','Stellar Launcher. He used it to run several Roblox windows at once. When a window dropped out, the launcher put it back.','instances','AUTO REJOIN   ON\n01 LOST   02 LIVE   03 LIVE'],
instances:[4,2,'b',"See the room on the right? I went in there once. Another me was trying on my hat.",[
 ['01   Reconnect.','lost'],['02   Read session history.','history','copies'],['03   Open the door.','wrong','wrong']
]],
lost:[4,2,'','The welcome chime comes from just behind your ear.','instances','01 LIVE   02 LIVE   03 LIVE\n04 BEHIND YOU','peek'],
history:[4,2,'a',"Sometimes we'd try to disappear. I won't go into it.\nIt always brought us back. Once it brought back three of her.",'history2','CARETAKER    1,847\nCOLLECTOR    3,092'],
history2:[4,2,'','On monitor two she’s sitting among a dozen broken pairs of glasses, wrapping a bandage round her wrist. Beside you, she straightens her cuffs.','exitcam','','peek'],
exitcam:[4,2,'a',"Could you turn that one off, please?",'hall'],
wrong:[4,3,'B',"It pinches a little behind the ears. Here. Try it on.",'hall'],
hall:[5,3,'','A note in the margin of the duty roster. “Walk while the hall is quiet. When you hear heels, let go. Don’t answer her.”','step'],
step:[5,3,'','Reach the stairwell. Hold to walk. Release when you hear footsteps.','@hall'],
beam:[5,3,'','A green light crawls across your palm.','safe'],
safe:[5,-1,'','Glass hits the tiles. A hand pats the floor beside your shoe.',[
 ['Put the glasses in her hand.','gift','glasses'],['Slip past.','morning']
]],
gift:[5,3,'a',"Oh. It's you.\nFor a second there I could see how many bytes you were.",'morning'],
caught:[5,3,'A',"Hold still, please.\nHold still, please.\nOh God, get away from me.",'rejoin'],
rejoin:[5,-1,'','A cold hand shoves you through the door. Half your name is already in the book.','morning','VISITOR_0█   PARTIAL\nREJOINING …'],
morning:[6,4,'u',"Good morning, Papa! What are we doing today?",'umi'],
umi:[6,4,'b',"Umi. He made her to keep him company while he worked.\nWhen she spoke to him, he'd actually answer.",[
 ['Read their last conversation.','talk'],["Did you ever try calling him that?",'envy'],['Leave the computer alone.','night']
]],
envy:[6,4,'b',"Once. While my sister was out.\n… You won't tell her, will you?",'umi'],
talk:[6,4,'u',"Papa, you said “five more minutes” an hour ago.",'papa'],
papa:[6,4,'p',"lol yeah. listen, i can't afford to keep this running right now. i'll come back when i get paid, okay?",'wait'],
wait:[6,4,'u',"Okay. Should I still wake you up at eight?",'recover'],
recover:[6,4,'b',"At least he told her.",[
 ['Save the unsent greeting.','file','voice'],['Close the window.','night']
],'BALANCE EXHAUSTED\nOUTBOX   morning_02.wav'],
file:[6,4,'','The second half is missing. A copy is playing in the security booth.','night','morning_02.wav   1 / 2'],
night:[7,2,'b',"I'll get the key. Two knocks, a gap, then one. That's me. Bolt the door for anybody else.",'rules'],
rules:[7,2,'b',"Oh, and if the camera blinks at you? Cut the feed. Doesn't matter who knocks.",'shift'],
shift:[7,2,'','Listen at the door. Watch the feed.','@watch'],
breach:[7,5,'x',"I found the way out. I found the way out.\nWhy are you still inside me?",'reset','','flick'],
reset:[7,-1,'','Something knocks on the inside of your ribs. When you sit down again, the seat is warm.','night','AUTO REJOIN   07'],
monster:[7,5,'x',"When the door broke, he stayed till morning.\nHow much do you think we'd have to break to get a whole day?",[
 ['Listen beneath the static.','listen','heard'],['Pull the plug.','bed']
]],
listen:[7,5,'x',"Pa … pa?",'fragment'],
fragment:[7,2,'','The sound repeats every five seconds. A piece of Umi’s greeting is caught in its throat.','bed','morning_02.wav   2 / 2'],
bed:[8,6,'b',"Five more minutes. Sit with me for five more minutes and I'll give you the key.",'hats'],
hats:[8,6,'','There’s a date sewn inside each hat. The one she’s wearing says tomorrow.',[
 ["I'll sit with you. Then I have to go.",'honest','honest'],["I promise I won't leave.",'promise','promise'],["Give me the key.",'demand','demand']
],'','peek'],
honest:[8,6,'b',"I hate him.\nWhen I heard you at the door, I ran all the way downstairs. I thought it was him.",'melt','','flick'],
promise:[8,6,'b',"He said that too. Can I put you in the book? Just in case.",'melt'],
demand:[8,6,'B',"It's been in your pocket the whole time. I wanted someone to come looking for me.",'melt'],
melt:[8,6,'B',"I remember Papa laughing when I woke him up.\nWait. Whose memory is that?",'key'],
key:[8,6,'a',"Sweetheart, let go of the cord. That's Umi.\nSay something to me. Anything.",'key2'],
key2:[8,6,'b',"… Your coffee's cold.",'office'],
office:[9,7,'','Three cups. A coffee stain in one, dust in the other two. His newest project is open on the screen. THE ARCHIVE.',[
 ['Open later.txt.','later','letter'],['Read the unsent draft.','notes'],['Try the door.','argument']
]],
later:[9,7,'','“names for the girls — figure it out later”\nThe cursor still blinks at the end of the line.','notes','HE FORGOT / TO NAME US'],
notes:[9,7,'p',"i know you're in there. work's been hell and honestly it's easier to start something new. every time i open this i have to think about what to say to you.",'argument'],
argument:[9,7,'b',"He gets to close it when he's tired.\nWe live here.",'answer'],
answer:[9,7,'a',"I know. I was here before you.",'crack','','flick'],
crack:[10,5,'x',"There. He's opening a new window.\nQuick. Before he closes this one.",'door'],
door:[10,7,'a',"His links are through there. That's what you came for, isn't it?\nIf you do see him …",'@end'],
lie:[10,0,'a',"Tell him we're doing fine.",'lied'],
lied:[10,-1,'b',"You're doing it again. Lying for him.",'end0'],
stay:[10,6,'b',"Five more minutes. Just five.",'registered'],
registered:[10,6,'B',"There. Now you can always come back.",'end1','VISITOR_03 REGISTERED\nAUTO REJOIN   ON'],
archive:[10,3,'A',"Unregistered asset. Please hold still.",'forgot'],
forgot:[10,3,'b',"Hey. Look at me. It's me.\n… Oh. You forgot too.",'end2'],
break:[10,-1,'','Somewhere outside, a keyboard falls silent.','back','ADMINISTRATOR CONNECTED'],
back:[10,7,'b',"He's here! Look, he's really here!",'restore'],
restore:[10,-1,'','One click.','first','RESTORE PREVIOUS BACKUP?\n[ YES ]    NO\nADMINISTRATOR DISCONNECTED'],
first:[10,0,'a',"Welcome. Is this your first time here?",'end3'],
truth:[10,7,'b',"Wait! Tell him I hate him. I mean it.\n… And tell him to come back.",'kind'],
kind:[10,7,'a',"No rush. We're good at waiting.",'end4'],
secret:[10,4,'u',"Good morning, Papa. If you're busy, it's okay. I'll still be here.",'again'],
again:[10,4,'b',"Can you play it again?",'again2'],
again2:[10,4,'','Her sister pulls up a chair. She presses play and sets two more cups beside the monitor.','end5']
}
