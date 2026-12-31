package au.com.whiterabbit.acornair;

import android.content.Context;
import android.content.res.AssetFileDescriptor;
import android.media.MediaPlayer;
import android.media.SoundPool;
import android.media.AudioAttributes;
import java.io.*;
import java.util.*;
import java.util.zip.*;
import java.nio.file.Files;
import java.nio.file.StandardCopyOption;
import static au.com.whiterabbit.acornair.Golf.NAMES;

final class Audio {
 static final String[] MODES={"Family","Corporate","Mates","Off"};
 final Context ctx;
 final File dir;
 final List<String[]> lines=new ArrayList<>();
 final Set<String> allowed=new HashSet<>();
 final Set<String> assetFiles=new HashSet<>();
 final ArrayDeque<String> history=new ArrayDeque<>();
 final MediaPlayer song;
 MediaPlayer voice;
 final SoundPool fx;
 int shot,putt;
 boolean music=true,voices=true,effects=true,paused=true,soft=false;
 int mode;
 String caption="";
 long until;
 Audio(Context context)throws IOException{
  ctx=context;dir=new File(context.getFilesDir(),"voices");
  try(BufferedReader r=new BufferedReader(new InputStreamReader(ctx.getAssets().open("lines.tsv"),"UTF-8"))){
   String s;while((s=r.readLine())!=null){
    String[] row=s.split("\t",4);lines.add(row);
    for(String n:NAMES){
     String folder=n.toLowerCase(Locale.ROOT);
     if(!row[0].startsWith("intro_")||row[0].equals("intro_"+folder))allowed.add(folder+"/"+row[0]+".wav");
    }
   }
  }
  for(String n:NAMES){
   String folder=n.toLowerCase(Locale.ROOT);
   try{String[] fs=ctx.getAssets().list("voices/"+folder);if(fs!=null)for(String f:fs)assetFiles.add(folder+"/"+f);}catch(IOException ignored){}
  }
  int musicId=ctx.getResources().getIdentifier("clubhouse","raw",ctx.getPackageName());
  song=musicId==0?null:MediaPlayer.create(ctx,musicId);if(song!=null)song.setLooping(true);
  fx=new SoundPool.Builder().setMaxStreams(3).setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_GAME).build()).build();
  shot=fx.load(ctx,R.raw.drive,1);putt=fx.load(ctx,R.raw.putt,1);
 }
 void volume(){
  if(song==null)return;
  float v=voice!=null?.045f:soft?.08f:.245f;song.setVolume(v,v);
  if(music&&!paused){if(!song.isPlaying())song.start();}else if(song.isPlaying())song.pause();
 }
 void stopVoice(){if(voice!=null){voice.release();voice=null;}volume();}
 void pause(){paused=true;stopVoice();fx.autoPause();}
 void resume(){paused=false;volume();}
 void release(){pause();if(song!=null)song.release();fx.release();}
 void swing(boolean putting){if(effects)fx.play(putting?putt:shot,.85f,.85f,1,0,1);}
 void say(int player,String trigger,boolean test){
  if(!test&&(mode==3||trigger.isEmpty()))return;
  String folder=NAMES[player].toLowerCase(Locale.ROOT);
  List<String[]> pool=new ArrayList<>(),fresh=new ArrayList<>();
  for(String[] row:lines){
   if(!(" "+row[1]+" ").contains(" "+trigger+" "))continue;
   if(trigger.equals("intro")&&!row[0].equals("intro_"+folder))continue;
   if(!test&&!row[2].contains(MODES[mode]))continue;
   pool.add(row);if(!history.contains(row[0]))fresh.add(row);
  }
  if(pool.isEmpty()||fresh.isEmpty()&&!test&&!trigger.equals("intro"))return;
  if(!fresh.isEmpty())pool=fresh;
  Collections.shuffle(pool);
  String[] row=pool.get(0);
  for(String[] option:pool){String f=folder+"/"+option[0]+".wav";if(new File(dir,f).isFile()||assetFiles.contains(f)){row=option;break;}}
  history.add(row[0]);if(history.size()>12)history.removeFirst();
  caption=NAMES[player]+"   •   "+row[3];until=android.os.SystemClock.uptimeMillis()+Math.max(3700,59*row[3].length());
  stopVoice();if(paused||(!voices&&!test))return;
  String file=folder+"/"+row[0]+".wav";
  boolean localFile=new File(dir,file).isFile(),assetFile=assetFiles.contains(file);
  if(!localFile&&!assetFile)return;
  try{
   MediaPlayer mp=new MediaPlayer();voice=mp;
   File local=new File(dir,file);
   if(localFile)mp.setDataSource(local.getAbsolutePath());
   else try(AssetFileDescriptor f=ctx.getAssets().openFd("voices/"+file)){mp.setDataSource(f.getFileDescriptor(),f.getStartOffset(),f.getLength());}
   mp.setOnPreparedListener(v->{if(voice==v&&!paused){volume();v.start();}});
   mp.setOnErrorListener((v,a,b)->{if(voice==v)stopVoice();return true;});
   mp.setOnCompletionListener(v->{if(voice==v)stopVoice();});
   mp.prepareAsync();
  }catch(Exception e){stopVoice();if(test)caption="No recording yet  •  "+file;}
 }
 int install(InputStream in)throws IOException{return VoicePack.install(in,dir,allowed);}
}
