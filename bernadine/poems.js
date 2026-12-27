/* Bernadine's poems. Day 1 is 27 December 2026, day 365 is 26 December 2027.
   To add one, copy a block, put it at the end and give it the next day number.
   A blank string "" makes a gap between verses. A window stays dark until its
   day arrives, so poems can be added early.

   Any block can also carry extras, shown under the poem:
     photo:"photos/beach.jpg", caption:"Hellshire, March"
     voice:"audio/day40.mp3"                                (a voice note)
     notes:[{from:"Floyd", text:"Happy new year!", voice:"audio/floyd.mp3"}]
   Put the files in the photos/ and audio/ folders beside this file. */
const POEMS = [
{day:1,title:"The Ice Queen",lines:["In a winter kingdom where snow drifts slow,","a name rises with quiet power: Ice Queen.","","She's B-Dash when she's bold,","Snowflake when she's soft,","Snow Tiger when she's fierce.","And sometimes, Princess, because even royalty","deserves a little affection.","","She stands on her own and chooses what's right.","I hope you win every battle.","","Long live the Ice Queen.","Happy Birthday, Princess!"]},
{day:2,title:"The Day After",lines:["The candles are out and the cake is half gone.","The paper is folded, the ribbon is wound.","Nobody sings on the twenty-eighth,","so here is a small, late sound:","","you are still the one we were singing about."]},
{day:3,title:"Snowflake",lines:["They say no two are alike","as if that were the clever part.","","The clever part is the falling:","all that way down through the dark,","with nothing to hold,","and landing whole."]},
{day:4,title:"Straight Talk",lines:["Some people hand you honey for a cut.","You hand me water, and a clean white cloth,","and say, this is going to sting.","","It stings.","Then it heals."]},
{day:5,title:"Last Night of the Year",lines:["Put down what the year asked you to carry.","Not forever. Just until morning.","","The bags will know where to find you.","Tonight your hands","are only hands."]},
{day:6,title:"First Morning",lines:["Nobody has walked here yet.","The whole field is one clean page","and the sun is still looking for its pen.","","Go on.","Make the first mark crooked.","It will be easier after that."]},
{day:7,title:"Snow Tiger",lines:["She does not roar at the wind.","She has met the wind.","","She sets one paw down, then the other,","and the mountain, which has seen everything,","makes a little room."]},
{day:8,title:"What Ice Remembers",lines:["Ice remembers it was a river.","Hold it a while and it tells you:","first a shine, then a drop,","then a long story,","running through your fingers,","about where it was going","before the cold came in."]},
{day:9,title:"Instructions for a Heavy Day",lines:["Drink something warm.","Open one window.","Answer one message, not all of them.","","Let the floor hold you up for a minute.","It has been waiting all its life","to be useful."]},
{day:10,title:"Sass",lines:["One eyebrow.","That was the entire speech.","","The room sat down,","took notes,","and agreed to do better."]},
{day:11,title:"Small Kingdom",lines:["A chair by the window.","A cup with a chip that fits your thumb.","A song you have played too many times.","","No army could take it.","None would know","what they had won."]},
{day:12,title:"Change Your Mindset",lines:["I moved the lamp, and the room was new.","Same walls. Same crack above the door.","I moved the lamp a foot or two","and saw what I had missed before:","","how much of what I called the dark","was only where the light was not."]},
{day:13,title:"The Listener",lines:["You did not say it would be fine.","You did not say you knew.","You pulled a second chair up close","and that was what got through."]},
{day:14,title:"Two Weeks In",lines:["Fourteen lit windows","and a castle full of evening.","","From the road it looks like someone is home.","From inside it looks like snow,","and the road,","and a long way still to shine."]}
];

/* The secret window. It opens on 27 December 2027 and not before. */
const SECRET = {day:366,title:"Round Again",lines:["You came back the long way,","through every window in the house.","","Three hundred and sixty-five small lights,","and you were in the room for each of them.","","Look behind you. The whole castle is on.","","Happy Birthday again, Bernadine."]};
