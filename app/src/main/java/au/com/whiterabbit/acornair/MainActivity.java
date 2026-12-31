package au.com.whiterabbit.acornair;

import android.app.*;
import android.content.*;
import android.graphics.*;
import android.net.Uri;
import android.opengl.GLSurfaceView;
import android.os.*;
import android.view.*;
import android.widget.*;
import java.io.*;
import java.util.*;
import static java.lang.Math.*;
import static au.com.whiterabbit.acornair.Golf.*;

public class MainActivity extends Activity {
 private GLSurfaceView surface;
 private Golf game;
 private Audio sound;
 private Controls ui;
 private SharedPreferences prefs;
 private boolean importing;
 private void immersive(){
  getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN|View.SYSTEM_UI_FLAG_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
 }
 @Override public void onWindowFocusChanged(boolean focus){super.onWindowFocusChanged(focus);if(focus)immersive();}
 @Override protected void onCreate(Bundle saved){
  super.onCreate(saved);immersive();
  prefs=getSharedPreferences("round",MODE_PRIVATE);
  try{
   Course[] all=new Course[3];
   for(int i=0;i<3;i++)all[i]=new Course(getAssets().open("hole"+i+".bin"));
   game=new Golf(all);sound=new Audio(this);
  }catch(IOException e){throw new IllegalStateException(e);}
  sound.music=prefs.getBoolean("music",true);sound.effects=prefs.getBoolean("fx",true);
  sound.voices=prefs.getBoolean("voices",true);sound.mode=prefs.getInt("mode",0);
  surface=new GLSurfaceView(this);surface.setEGLContextClientVersion(3);surface.setPreserveEGLContextOnPause(true);
  surface.setRenderer(new Scene(getAssets(),game));
  FrameLayout frame=new FrameLayout(this);frame.addView(surface);ui=new Controls();frame.addView(ui);
  frame.setOnApplyWindowInsetsListener((v,in)->{
   v.setPadding(in.getSystemWindowInsetLeft(),in.getSystemWindowInsetTop(),in.getSystemWindowInsetRight(),in.getSystemWindowInsetBottom());return in;
  });
  setContentView(frame);
 }
 void persist(){
  prefs.edit().putBoolean("music",sound.music).putBoolean("fx",sound.effects).putBoolean("voices",sound.voices).putInt("mode",sound.mode).apply();
 }
 @Override protected void onResume(){super.onResume();surface.onResume();sound.resume();ui.last=0;ui.invalidate();}
 @Override protected void onPause(){synchronized(game){if(ui.drag&&game.state==AIM)game.power=0;ui.drag=false;ui.last=0;}sound.pause();surface.onPause();persist();super.onPause();}
 @Override protected void onDestroy(){sound.release();super.onDestroy();}
 @Override public void onBackPressed(){
  synchronized(game){
   if(ui.dialog){ui.dialog=false;return;}
   if(ui.lesson){ui.lesson=false;return;}
   if(game.state==MENU){super.onBackPressed();return;}
   if(game.overhead){game.overhead=false;return;}
   ui.dialog=true;
  }
 }
 void selectPack(){
  if(importing)return;
  Intent intent=new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("*/*").addCategory(Intent.CATEGORY_OPENABLE);
  try{startActivityForResult(intent,7);}catch(ActivityNotFoundException e){toast("No file picker is installed.");}
 }
 void toast(String msg){Toast.makeText(this,msg,Toast.LENGTH_LONG).show();}
 @Override protected void onActivityResult(int code,int result,Intent data){
  super.onActivityResult(code,result,data);
  if(code!=7||result!=RESULT_OK||data==null||data.getData()==null)return;
  Uri uri=data.getData();importing=true;
  new Thread(()->{
   String msg;
   try(InputStream in=getContentResolver().openInputStream(uri)){
    int n=sound.install(in);msg=n==0?"No matching WAVs. Use folders such as rusty/intro_rusty.wav.":n+" voice clips installed";
   }catch(Exception e){msg="Could not finish import. Check the WAV ZIP.";}
   final String resultText=msg;
   runOnUiThread(()->{importing=false;if(!isDestroyed())toast(resultText);});
  },"Import voices").start();
 }
 final class Controls extends View {
  final int DARK=0xf1123940,GOLD=0xffffcd4e,CREAM=0xfffffae7,MINT=0xff88ecd1;
  final String[] role={"BIG HITTER","THE PROFESSOR","POWERHOUSE","TRICKSTER","PUTTING ACE","BUSH EXPLORER"};
  final String[] perk={"20% more drive. Time it carefully.","Precise shots and slower timing.","Power out of sand and rough.","Extra curl for shaping shots.","Gentle drives and longer putts.","45% less wind. Stronger recoveries."};
  final Paint p=new Paint(Paint.ANTI_ALIAS_FLAG);
  final ArrayList<RectF> areas=new ArrayList<>();
  final ArrayList<Runnable> actions=new ArrayList<>();
  final Golf g=game;
  boolean drag,dialog,lesson;
  double startAim,rot;
  float scale,w,h,x0,y0;
  long last;
  Controls(){
   super(MainActivity.this);setLayerType(LAYER_TYPE_HARDWARE,null);
   p.setTypeface(Typeface.createFromAsset(getAssets(),"nunito.ttf"));setClickable(true);
  }
  void rect(Canvas c,float x,float y,float a,float b,float r,int color){
   p.setColor(color);c.drawRoundRect(x,y,x+a,y+b,r,r,p);
  }
  void label(Canvas c,String t,float x,float y,float size,float width,int color){
   p.setTextAlign(Paint.Align.CENTER);p.setColor(color);p.setTextSize(size);
   if(p.measureText(t)>width)p.setTextSize(size*width/p.measureText(t));
   c.drawText(t,x,y-(p.ascent()+p.descent())/2,p);
  }
  void button(Canvas c,String text,float x,float y,float width,int color,Runnable act){
   rect(c,x,y+3,width,45,15,0x66061b21);rect(c,x,y,width,45,15,color);
   label(c,text,x+width/2,y+22,18,width-15,color==DARK?CREAM:DARK);
   areas.add(new RectF(x,y,x+width,y+45));actions.add(act);
  }
  void say(String tag){sound.say(g.player,tag,false);}
  void start(){
   g.begin(0);say("intro");lesson=!prefs.getBoolean("taught",false);
  }
  void menu(Canvas c){
   if(h>w*1.15f){
    float m=w/2,b=560,top=h*.53f;
    label(c,"ACORN AIR   /   3D",m,42,27,440,DARK);
    float a=(w-b)/2,y=top;
    rect(c,a,y,b,360,30,DARK);
    label(c,"SELECT YOUR GOLFER     "+((g.player+1)%6+1)+" / 6",m,y+30,15,b-40,MINT);
    label(c,NAMES[g.player],m,y+78,46,b-45,CREAM);
    label(c,role[g.player],m,y+116,17,b-50,GOLD);
    label(c,perk[g.player],m,y+144,17,b-50,CREAM);
    for(int i=0;i<3;i++){
     double[] stats=SKILL[g.player];float left=a+b*.43f;
     label(c,new String[]{"Power","Control","Putting"}[i],a+b*.22f,y+178+24*i,15,b*.34f,MINT);
     rect(c,left,y+174+24*i,b*.52f,9,4,0xff325961);
     rect(c,left,y+174+24*i,b*.52f*(float)(i==1?1.27-stats[1]*.5:stats[i]/1.21),9,4,i==0?GOLD:MINT);
    }
    button(c,"Play as "+NAMES[g.player],a+22,y+262,b-44,GOLD,this::start);
    button(c,"‹",14,y+155,54,DARK,()->{g.player=(g.player+5)%6;g.rotation=.2;});
    button(c,"›",w-68,y+155,54,DARK,()->{g.player=(g.player+1)%6;g.rotation=.2;});
    button(c,"Sound & voices",m-95,y+382,190,DARK,()->dialog=true);
    return;
   }
   label(c,"ACORN AIR   /   3D",w*.28f,37,25,w*.43f,DARK);
   float a=w*.53f,b=w*.43f,m=a+b/2;
   rect(c,a,h*.5f-159,b,318,30,DARK);
   float y=h*.5f-128;
   label(c,"SELECT YOUR GOLFER     "+((g.player+1)%6+1)+" / 6",m,y,14,b-30,MINT);
   label(c,NAMES[g.player],m,y+46,43,b-35,CREAM);
   label(c,role[g.player],m,y+83,16,b-30,GOLD);
   label(c,perk[g.player],m,y+111,16,b-30,CREAM);
   for(int i=0;i<3;i++){
    double[] stats=SKILL[g.player];float left=a+b*.38f;
    label(c,new String[]{"Power","Control","Putting"}[i],a+b*.196f,y+142+23*i,14,b*.32f,MINT);
    rect(c,left,y+138+23*i,b*.54f,9,4,0xff325961);
    rect(c,left,y+138+23*i,b*.54f*(float)(i==1?1.27-stats[1]*.5:stats[i]/1.21),9,4,i==0?GOLD:MINT);
   }
   button(c,"Play as "+NAMES[g.player],a+18,y+218,b-36,GOLD,this::start);
   button(c,"‹",14,h*.50f-23,48,DARK,()->{g.player=(g.player+5)%6;g.rotation=.2;});
   button(c,"›",a-63,h*.50f-23,48,DARK,()->{g.player=(g.player+1)%6;g.rotation=.2;});
   button(c,"Sound & voices",w*.265f-80,h-59,160,DARK,()->dialog=true);
  }
  void settings(Canvas c){
   c.drawColor(0x7506232d);float m=w/2,y=h/2-184;
   rect(c,m-236,y,472,368,24,DARK);
   label(c,"CLUBHOUSE",m,y+32,23,380,GOLD);
   button(c,"Music "+(sound.music?"on":"off"),m-214,y+62,205,CREAM,()->{sound.music=!sound.music;sound.volume();});
   button(c,"Effects "+(sound.effects?"on":"off"),m+9,y+62,205,CREAM,()->sound.effects=!sound.effects);
   button(c,"Voices "+(sound.voices?"on":"off"),m-214,y+119,205,CREAM,()->{sound.voices=!sound.voices;sound.stopVoice();});
   button(c,"Banter · "+Audio.MODES[sound.mode],m+9,y+119,205,CREAM,()->{sound.mode=(sound.mode+1)%4;sound.until=0;sound.stopVoice();});
   button(c,importing?"Importing…":"Import WAV ZIP",m-214,y+176,205,MINT,MainActivity.this::selectPack);
   button(c,"Test "+NAMES[g.player],m+9,y+176,205,MINT,()->sound.say(g.player,"intro",true));
   label(c,SystemClock.uptimeMillis()<sound.until?sound.caption:"No voice file? You’ll still see captions.",m,y+250,16,425,CREAM);
   button(c,g.state==MENU?"How to play":"End round",m-214,y+291,205,CREAM,()->{
    if(g.state==MENU){lesson=true;dialog=false;}
    else new AlertDialog.Builder(MainActivity.this).setMessage("Leave this round?").setNegativeButton("Cancel",null)
     .setPositiveButton("Leave",(d,id)->{synchronized(g){g.state=MENU;g.overhead=false;dialog=false;lesson=false;drag=false;sound.stopVoice();}}).show();
   });
   button(c,"Done",m+9,y+291,205,GOLD,()->{dialog=false;persist();});
  }
  void tutorial(Canvas c){
   c.drawColor(0x82062023);float m=w/2,y=h/2-143;rect(c,m-244,y,488,286,24,DARK);
   String[] steps={"Slide sideways to aim. Choose your club and spin.","Pull down for power, then release.","Tap when the marker reaches the green centre.","On the green, pull and release to putt."};
   label(c,"FLIGHT SCHOOL",m,y+36,25,440,GOLD);
   for(int i=0;i<4;i++)label(c,steps[i],m,y+83+i*33,18,442,CREAM);
   button(c,"Got it",m-104,y+218,208,MINT,()->{lesson=false;prefs.edit().putBoolean("taught",true).apply();});
  }
  void card(Canvas c){
   c.drawColor(0x80305454);float m=w/2,y=h/2-163;rect(c,m-233,y,466,326,26,DARK);
   label(c,g.hole==2?"ROUND COMPLETE":"HOLE COMPLETE",m,y+32,24,400,GOLD);
   int sum=0,par=0;
   for(int i=0;i<3;i++){
    if(g.score[i]>0){sum+=g.score[i];par+=PAR[i];}
    label(c,HOLES[i],m-109,y+80+37*i,18,192,CREAM);
    label(c,"Par "+PAR[i],m+54,y+80+37*i,17,94,MINT);
    label(c,g.score[i]==0?"–":""+g.score[i],m+155,y+80+37*i,18,72,CREAM);
   }
   label(c,sum+" shots   •   "+(sum==par?"Level par":abs(sum-par)+(sum<par?" under":" over")),m,y+199,21,420,GOLD);
   label(c,"Best round   "+(prefs.contains("best")?prefs.getInt("best",0)+" shots":"–"),m,y+230,15,400,MINT);
   button(c,"Clubhouse",m-209,y+259,173,CREAM,()->{g.state=MENU;sound.stopVoice();});
   button(c,g.hole==2?"Play again":"Next hole",m-19,y+259,226,GOLD,()->{g.begin((g.hole+1)%3);sound.until=0;sound.stopVoice();});
  }
  void course(Canvas c){
   float m=w/2;
   rect(c,12,11,198,62,17,DARK);label(c,(g.hole+1)+"   "+HOLES[g.hole],111,30,19,174,CREAM);
   label(c,"PAR "+PAR[g.hole]+"    •    SHOT "+(g.shots+1),111,54,14,177,MINT);
   rect(c,w-170,11,158,62,17,DARK);label(c,Golf.format(g.dist()),w-91,31,21,140,GOLD);label(c,LIES[g.lie()],w-91,54,15,140,CREAM);
   rect(c,m-73,11,146,44,16,DARK);
   label(c,round(hypot(WX[g.hole],WZ[g.hole])*3.6)+" km/h",m+17,33,16,97,CREAM);
   c.save();c.rotate((float)toDegrees(atan2(WX[g.hole],WZ[g.hole])-g.aim),m-44,33);label(c,"↑",m-44,33,27,32,MINT);c.restore();
   if(g.state==AIM&&!drag){
    button(c,"Menu",12,84,90,DARK,()->dialog=true);
    button(c,g.overhead?"Back":"Overview",12,h-61,120,DARK,()->g.overhead=!g.overhead);
    button(c,"−",w-244,h-61,46,DARK,()->{g.club=max(0,g.club-1);g.preview=null;});
    button(c,"+",w-58,h-61,46,DARK,()->{g.club=min(7,g.club+1);g.preview=null;});
    rect(c,w-192,h-61,128,45,15,DARK);label(c,CLUB[g.club],w-128,h-47,16,119,CREAM);
    label(c,round(MAX[g.club]*g.factor(g.club))+" m",w-128,h-28,14,116,MINT);
    if(g.club!=7)button(c,"Spin · "+SPIN[g.spin],w-192,h-116,180,DARK,()->g.spin=(g.spin+1)%9);
    if(g.overhead)label(c,"Tap Back to swing",m,h-39,18,260,DARK);
    else label(c,"Slide to aim  •  Pull to swing",m-45,h-38,17,w-404,CREAM);
   }
   if(drag||g.state==TIMING){
    float a=m-160,y=h-64;
    rect(c,a,y,320,27,13,DARK);
    if(g.state==TIMING){
     rect(c,m-27,y+2,54,23,8,MINT);rect(c,m+(float)g.needle*153-4,y-5,8,37,4,GOLD);
     label(c,"Tap in the centre",m,h-20,16,340,CREAM);
    }else{
     rect(c,a,y,(float)g.power*320,27,12,GOLD);
     label(c,round(100*g.power)+"%",m,h-20,18,340,CREAM);
    }
   }
   if(g.state==RESULT){rect(c,m-153,84,306,48,18,DARK);label(c,g.message,m,108,21,278,GOLD);}
  }
  void tick(double dt){
   int prev=g.state;
   g.step(dt);
   if(g.state!=prev&&g.state==FLIGHT)sound.swing(g.club==7);
   if(!g.event.isEmpty()){say(g.event);g.event="";}
   if(prev!=CARD&&g.state==CARD&&g.hole==2){
    int sum=g.score[0]+g.score[1]+g.score[2];
    if(sum<prefs.getInt("best",999))prefs.edit().putInt("best",sum).apply();
   }
   if(g.state==AIM&&g.age>24&&g.age-dt<=24&&!drag&&!g.overhead)say(g.shots==0?"opener":"slow");
   boolean soft=g.state==TIMING||g.state==STRIKE||drag&&g.state==AIM;
   if(sound.soft!=soft){sound.soft=soft;sound.volume();}
  }
  @Override protected void onDraw(Canvas c){
   super.onDraw(c);long now=SystemClock.uptimeMillis();
   synchronized(g){
    scale=min(getHeight()/480f,getWidth()/720f);if(scale<=0)return;
    w=getWidth()/scale;h=getHeight()/scale;c.save();c.scale(scale,scale);areas.clear();actions.clear();
    if(!dialog&&!lesson)tick(last==0?0:min(.08,(now-last)*.001));
    last=now;
    if(g.state==MENU)menu(c);else if(g.state==CARD)card(c);else course(c);
    if(!dialog&&!lesson&&!drag&&now<sound.until&&(g.state==AIM||g.state==RESULT||g.state==CARD)){
     float y=g.state==CARD?h-57:143;float width=min(w-40,650);
     rect(c,w/2-width/2,y,width,44,16,CREAM);label(c,sound.caption,w/2,y+22,16,width-22,DARK);
    }
    if(dialog||lesson){areas.clear();actions.clear();if(dialog)settings(c);else tutorial(c);}
    c.restore();
   }
   postInvalidateOnAnimation();
  }
  @Override public boolean onTouchEvent(MotionEvent e){
   synchronized(g){
    float x=e.getX()/scale,y=e.getY()/scale;
    switch(e.getActionMasked()){
     case MotionEvent.ACTION_DOWN:
      for(int i=areas.size()-1;i>=0;i--)if(areas.get(i).contains(x,y)){actions.get(i).run();areas.clear();return true;}
      if(lesson||dialog)return true;
      if(g.state==TIMING){g.strike(g.needle);return true;}
      if(g.state!=MENU&&(g.state!=AIM||g.overhead))return true;
      x0=x;y0=y;startAim=g.aim;rot=g.rotation;drag=true;break;
     case MotionEvent.ACTION_MOVE:
      if(!drag)break;
      if(g.state==MENU)g.rotation=rot+(x-x0)*.011;
      if(g.state==AIM){
       g.age=0;g.aim=startAim+(x-x0)*(g.club==7?.00085:.0017);
       g.power=min(1,max(0,(y-y0)/(h*.47)));
      }break;
     case MotionEvent.ACTION_CANCEL:
      if(drag&&g.state==AIM)g.power=0;
      drag=false;break;
     case MotionEvent.ACTION_UP:
      if(drag&&g.state==AIM)g.release();drag=false;performClick();break;
    }
   }
   return true;
  }
  @Override public boolean performClick(){super.performClick();return true;}
 }
}
