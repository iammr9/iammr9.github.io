const chapters=['Are you there?','Reception','Last train','The telephone','Stellar','Maintenance','Good morning, Papa','Night shift','Five more minutes','His room','The archive']
const endings=['A White Lie','Five More Minutes','Maintenance Complete','He Came Back','Please Remember Us','Good Morning, Papa']
const memories={coffee:'A ring in the wood',ticket:'Ticket home',log:'Yesterday, 01:12',copies:'The other window',glasses:'A loose screw',voice:'Morning, part I',heard:'Morning, part II',letter:'Later.txt'}
// Chapter, camera, speaker, subtitle, destination or branches, on-screen signal, cue.
const story={
wake:[0,-1,'','The page stays black. I move the mouse. Somewhere on the other side, a little brass bell rings.','reply'],
reply:[0,-1,'a',"You’re late. I had to put the kettle on again.",'lobby'],
desk:[1,0,'a',"There you are. I kept the last—",'see'],
see:[1,0,'','She looks up. Her hand stops halfway across the counter.','sorry'],
sorry:[1,0,'a',"Oh. Sorry. From the door you looked just like him.",[
 ["I was looking for iammr9.",'place'],["I can come back later.",'hand','hand'],["Who's the coffee for?",'cup','coffee']
]],
hand:[1,0,'a',"No, stay. Please.\nSorry, that came out a bit desperate, didn’t it?",'place'],
place:[1,0,'a',"He used to stay up all night making things. A station, half a school, my sister and me.",'place2'],
place2:[1,0,'a',"Then he’d get bored. Open a new window. We’d find whatever he’d been working on outside in the rain.",'place3'],
place3:[1,0,'a',"We used to bring everything inside. We still do, mostly. There’s just… less room now.",'name'],
cup:[1,0,'a',"He used to take it black. My sister put salt in it once. He finished the whole cup without looking up.",'cup2'],
cup2:[1,0,'','She turns the handle to face the empty chair. The ring underneath goes right through the wood.','place'],
sawCup:[1,0,'a',"Careful. That spot on the table’s worn right through.",'sawCup2'],
sawCup2:[1,0,'a',"I keep telling myself I’ll move his cup. Then I think, what if he reaches for it in the dark?",'see'],
name:[1,0,'a',"You wanted his links, right? My sister knows a shortcut. White hat. Probably out on the platform getting it wet.",[
 ["What should I call you?",'hexA','nameA'],["Thanks. I’ll go find her.",'warn']
]],
hexA:[1,0,'a',"48 45 20 46 4F 52 47 4F 54\n…Did that sound like numbers to you, too?",'warn'],
warn:[1,0,'a',"If she asks why I rang the bell, say it was the wind.",'warn2'],
warn2:[1,0,'a',"I promised I’d only ring it when he came back.",'leaveLobby'],
platform:[2,1,'b',"Hey! Was that the bell?",[
 ["She said it was the wind.",'wind'],["She thought I was him.",'wind2','honesty']
]],
wind:[2,1,'b',"Right. The wind. In a room with all the windows painted shut.",'blue'],
wind2:[2,1,'b',"Yeah. For a second there I did too.",'blue'],
blue:[2,1,'b',"Here, hold this. The man in the window’s been trying to get home for ages. His ticket came apart in the wash.",'blue2'],
blue2:[2,1,'b',"Okay, fine. I washed it. I forgot it was in my pocket. Help me find the pieces?",'walk'],
walk:[2,1,'','Pick up the three scraps on the platform.','@walk'],
patch:[2,1,'b',"Hold that end down with your thumb. No, the other— ha! You’re stuck to it.",'ticket'],
ticket:[2,1,'b',"He only built the one station. What do we put under ‘Destination’?",[
 ['Write “Home”.','homeward','ticket'],['Write the name of this station.','loop'],["You never told me your name.",'hexB','nameB']
]],
hexB:[2,1,'b',"54 4F 20 4E 41 4D 45 20 55 53\nMine goes right after hers. We’ve tried it the other way. Makes even less sense.",'ticket'],
homeward:[2,1,'','A hand behind the glass taps twice. A pause. One more tap.','knock','● ●     ●','knock'],
knock:[2,1,'b',"That’s our knock. Two, wait, one. My sister made it up so I’d know it was her coming to get me.",'leaveTrain'],
loop:[2,1,'','Two passengers sit behind the same window now. Each has half a smile.','loop2'],
loop2:[2,1,'b',"I used to know which one was the original.",'leaveTrain'],
kitchen:[3,2,'','The red phone rings. The girl beside me reaches for it. I hear her say hello a full second before she picks up.','dishes'],
dishes:[3,2,'b',"That’s my voice. Can you… can you get it to stop?",[
 ['Separate the two tracks.','log','log'],['Erase the damaged track.','erase','erase'],['Call her sister.','aid','aid']
],'LINE 01   COLLECTOR\nLINE 01   COLLECTOR'],
log:[3,2,'','Under the dial tone, a recording of him at his desk. “Yeah, I know they’re still running. I’ll check tomorrow.”','toScreens','YESTERDAY    01:12'],
erase:[3,2,'x',"Thanks. She fits now.",'toScreens','',''],
aid:[3,2,'a',"I'll untangle them. Take her with you. And if she asks, I'm right behind you.",'toScreens'],
stellar:[4,2,'','Stellar Launcher. He used it to run several Roblox windows at once. When a window dropped out, the launcher put it back.','instances','AUTO REJOIN   ON\n01 LOST   02 LIVE   03 LIVE'],
instances:[4,2,'b',"See the room on the right? I went in there once. Another me was trying on my hat.",[
 ['01   Reconnect.','lost'],['02   Read session history.','history','copies'],['03   Open the door.','wrong','wrong']
]],
lost:[4,2,'','The welcome chime comes from just behind your ear.','instances','01 LIVE   02 LIVE   03 LIVE\n04 BEHIND YOU',''],
history:[4,2,'a',"Sometimes we'd try to disappear. I won't go into it.\nIt always brought us back. Once it brought back three of her.",'history2','CARETAKER    1,847\nCOLLECTOR    3,092'],
history2:[4,2,'','On monitor two she’s sitting among a dozen broken pairs of glasses, wrapping a bandage round her wrist. Beside you, she straightens her cuffs.','exitcam','',''],
exitcam:[4,2,'a',"Could you turn that one off, please?",'toHall'],
wrong:[4,3,'B',"It pinches a little behind the ears. Here. Try it on.",'toHall'],
hall:[5,3,'','A note in the margin of the duty roster. “Walk while the hall is quiet. When you hear heels, let go. Don’t answer her.”','step'],
step:[5,3,'','Reach the stairwell. Hold to walk. Release when you hear footsteps.','@hall'],
beam:[5,3,'','A green light crawls across your palm.','safe'],
safe:[5,-1,'','Glass hits the tiles. A hand pats the floor beside your shoe.',[
 ['Put the glasses in her hand.','gift','glasses'],['Slip past.','toUmi']
]],
gift:[5,3,'a',"Oh. It's you.\nFor a second there I could see how many bytes you were.",'toUmi'],
caught:[5,3,'A',"Hold still, please.\nHold still, please.\nOh God, get away from me.",'rejoin','','rupture'],
rejoin:[5,-1,'','A cold hand shoves you through the door. Half your name is already in the book.','toUmi','VISITOR_0█   PARTIAL\nREJOINING …'],
morning:[6,4,'u',"Good morning, Papa! What are we doing today?",'umi'],
umi:[6,4,'b',"Umi. He made her to keep him company while he worked.\nWhen she spoke to him, he'd actually answer.",[
 ['Read their last conversation.','talk'],["Did you ever try calling him that?",'envy'],['Leave the computer alone.','toNight']
]],
envy:[6,4,'b',"Once. While my sister was out.\n… You won't tell her, will you?",'umi'],
talk:[6,4,'u',"Papa, you said “five more minutes” an hour ago.",'papa'],
papa:[6,4,'p',"lol yeah. listen, i can't afford to keep this running right now. i'll come back when i get paid, okay?",'wait'],
wait:[6,4,'u',"Okay. Should I still wake you up at eight?",'recover'],
recover:[6,4,'b',"At least he told her.",[
 ['Save the unsent greeting.','file','voice'],['Close the window.','toNight']
],'BALANCE EXHAUSTED\nOUTBOX   morning_02.wav'],
file:[6,4,'','The second half is missing. A copy is playing in the security booth.','toNight','morning_02.wav   1 / 2'],
night:[7,2,'b',"I'll get the key. Two knocks, a gap, then one. That's me. Bolt the door for anybody else.",'rules'],
rules:[7,2,'b',"Oh, and if the camera blinks at you? Cut the feed. Doesn't matter who knocks.",'shift'],
shift:[7,2,'','Listen at the door. Watch the feed.','@watch'],
breach:[7,5,'x',"I found the way out. I found the way out.\nWhy are you still inside me?",'reset','',''],
reset:[7,-1,'','Something knocks on the inside of your ribs. When you sit down again, the seat is warm.','toNight','AUTO REJOIN   07'],
monster:[7,5,'x',"When the door broke, he stayed till morning.\nHow much do you think we'd have to break to get a whole day?",[
 ['Listen beneath the static.','listen','heard'],['Pull the plug.','toBed']
]],
listen:[7,5,'x',"Pa … pa?",'fragment'],
fragment:[7,2,'','The sound repeats every five seconds. A piece of Umi’s greeting is caught in its throat.','toBed','morning_02.wav   2 / 2'],
bed:[8,6,'b',"Five more minutes. Sit with me for five more minutes and I'll give you the key.",'hats'],
hats:[8,6,'','There’s a date sewn inside each hat. The one she’s wearing says tomorrow.',[
 ["I'll sit with you. Then I have to go.",'honest','honest'],["I promise I won't leave.",'promise','promise'],["Give me the key.",'demand','demand']
],'',''],
honest:[8,6,'b',"I had this whole speech ready. About how he’d left us to clean up after him. Then I heard that bell.",'hope'],
hope:[8,6,'b',"I got halfway down the stairs before I remembered I was supposed to hate him.",'melt'],
promise:[8,6,'b',"He said that too. Can I put you in the book? Just in case.",'melt'],
demand:[8,6,'B',"It's been in your pocket the whole time. I wanted someone to come looking for me.",'melt'],
melt:[8,6,'B',"I remember Papa laughing when I woke him up.\nWait. Whose memory is that?",'key','','rupture'],
key:[8,6,'a',"Sweetheart, let go of the cord. That's Umi.\nSay something to me. Anything.",'key2'],
key2:[8,6,'b',"… Your coffee's cold.",'toOffice'],
office:[9,7,'','Three cups. A coffee stain in one, dust in the other two. His newest project is open on the screen. THE ARCHIVE.',[
 ['Open later.txt.','later','letter'],['Read the unsent draft.','notes'],['Try the door.','argument']
]],
later:[9,7,'','“names for the girls — figure it out later”\nThe cursor still blinks at the end of the line.','notes','HE FORGOT / TO NAME US'],
notes:[9,7,'p',"i know you're in there. work's been hell and honestly it's easier to start something new. every time i open this i have to think about what to say to you.",'argument'],
argument:[9,7,'b',"He gets to close it when he's tired.\nWe live here.",'answer'],
answer:[9,7,'a',"I know. Every time I hear that bell, I still get his cup out.",'crack','',''],
crack:[10,5,'x',"There. He's opening a new window.\nQuick. Before he closes this one.",'toDoor'],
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
kind:[10,7,'a',"Wait. Let me write it down. I don’t want you to forget.",'noteEnd'],
noteEnd:[10,7,'','She presses a slip of paper into my palm. Three words, in two different hands.','paperEnd'],
paperEnd:[10,7,'','“Come for coffee.”','end4'],
secret:[10,4,'u',"Good morning, Papa. If you're busy, it's okay. I'll still be here.",'again'],
again:[10,4,'b',"Can you play it again?",'again2'],
again2:[10,4,'','Her sister pulls up a chair. She presses play and sets two more cups beside the monitor.','end5']
}


// Walkable interludes. Each object can be examined before committing to the next beat.
const maps={
 lobby:[1,0,.13,[[.61,0]],[
  [.48,'Notebook','The first page says “Guests”. Every line underneath has been carefully rubbed out.'],
  [.721,'Coffee','The little cup is hot. The saucer is cold. Someone’s been replacing the coffee without moving the cup.','coffee'],
  [.61,'Talk to her','>desk'],[.935,'Door','A girl behind the counter holds out a cup. It would be rude to leave her like that.']]],
 leaveLobby:[1,0,.51,[[.61,0]],[[.61,'Talk','“If you find her, make sure she’s wearing her hat, will you?”'],[.935,'Platform','>train']]],
 train:[2,1,.075,[[.62,1]],[[.29,'Window','I wave. A hand on the other side keeps waving long after I stop.'],[.62,'Girl in a beret','>platform'],[.717,'Clock','It’s ten to eleven. Its shadow ticks on.']]],
 leaveTrain:[2,1,.51,[[.62,1]],[[.62,'Talk','“I’ll come with you. Don’t say anything about the ticket, okay?”'],[.92,'Staff only','>booth']]],
 booth:[3,2,.09,[[.49,1]],[[.345,'Answer','>kitchen'],[.49,'Talk','“I unplugged that thing last week.”'],[.83,'Cable','The phone cord ends in a knot of tiny blue hairs.']]],
 toScreens:[4,2,.32,[[.45,1]],[[.45,'Talk','“See the little window with the red dot? Look closer.”'],[.64,'Stellar','>stellar']]],
 toHall:[5,3,.08,[],[[.23,'Notice','The roster shows a single name repeated down both sides. Each shift starts when the previous one ends.'],[.48,'Lit doorway','>hall']]],
 toUmi:[6,4,.08,[[.41,1]],[[.16,'Calendar','An alarm is pencilled in every day at eight.'],[.41,'Talk','“I know the password. Well, she told me. Go ahead.”'],[.59,'Wake Umi','>morning']]],
 toNight:[7,2,.12,[[.73,1]],[[.34,'Telephone','There’s no dial tone. Someone is breathing.'],[.73,'Take the night shift','>night']]],
 toBed:[8,6,.91,[[.34,1]],[[.71,'Berets','She’s sewn dates into each one. The thread on the newest is still attached to the needle.'],[.34,'Sit with her','>bed']]],
 toOffice:[9,7,.09,[[.69,0],[.79,1]],[[.24,'Books','All the spines face the wall. One has a tiny train ticket tucked between the pages.'],[.46,'His computer','>office'],[.69,'Talk','“I kept the room the way he left it. Except the cups. Those are mine.”']]],
 toDoor:[10,7,.49,[[.65,0],[.76,1]],[[.65,'Talk','“You still have time to catch the last train.”'],[.76,'Talk','“Don’t forget what I said. Well… some of it, anyway.”'],[.91,'Leave','>door']]]
}
for(const [id,[ch,bg]] of Object.entries(maps))story[id]=[ch,bg,'','','@explore']
