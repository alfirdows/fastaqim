#!/bin/bash
# Fetches public recitations from everyayah.com into a temporary folder and runs vowel.mjs on them. Nothing is kept.
D=$1; Q=$(dirname "$0")/vowel.mjs; F="ffmpeg -loglevel error -y"; G=https://everyayah.com/data
get(){ # reciter surah from to out
 : > $D/l.txt; for i in $(seq $3 $4); do f=$(printf %03d%03d $2 $i); curl -fsSL -o $D/$1-$f.mp3 $G/$1/$f.mp3 && echo "file '$1-$f.mp3'" >> $D/l.txt; done; $F -f concat -i $D/l.txt -ar 16000 -ac 1 $D/$5.wav; }
R=$D/res.txt; : > $R
# the reported mistake: the first word of ayah 19 put in place of the first word of ayah 15
K=Ghamadi_40kbps; get $K 76 15 15 w15; get $K 76 19 19 w19
$F -ss 1.16 -i $D/w15.wav $D/rest.wav; $F -i $D/w19.wav -t 0.878 $D/first.wav; $F -f lavfi -t 1 -i anullsrc=r=16000:cl=mono $D/s.wav
printf "file 's.wav'\nfile 'first.wav'\nfile 'rest.wav'\nfile 's.wav'\n" > $D/c.txt; $F -f concat -i $D/c.txt -c copy $D/changed.wav
for t in full lite; do node $Q $D $t $D/changed.wav 76 15 15 15:1 | tee -a $R; node $Q $D $t $D/w15.wav 76 15 15 | tee -a $R; done
# correct recitations, different voices and speeds: nothing may be flagged
job(){ n=$1-$2; get $1 $2 $3 $4 $n; for t in full lite; do node $Q $D $t $D/$n.wav $2 $3 $4 | cut -c1-600 | tee -a $R; done; }
job Ghamadi_40kbps 76 1 31; job Husary_128kbps 56 1 40; job Minshawy_Murattal_128kbps 20 1 40; job Hudhaify_128kbps 36 1 40
job Muhammad_Ayyoub_128kbps 25 1 25; job Alafasy_128kbps 78 1 40; job Abdul_Basit_Murattal_192kbps 19 1 30
grep -q FAIL $R && exit 1; exit 0
