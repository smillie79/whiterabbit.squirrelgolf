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
 private Scene renderer;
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
  game.player=max(0,min(5,prefs.getInt("golfer",5)));sound.effects=prefs.getBoolean("fx",true);
  sound.voices=prefs.getBoolean("voices",true);sound.mode=prefs.getInt("mode",0);
  surface=new GLSurfaceView(this);surface.setEGLContextClientVersion(3);surface.setPreserveEGLContextOnPause(true);
  renderer=new Scene(getAssets(),game);surface.setRenderer(renderer);
  FrameLayout frame=new FrameLayout(this);frame.addView(surface);ui=new Controls();frame.addView(ui);
  frame.setOnApplyWindowInsetsListener((v,in)->{
   if(Build.VERSION.SDK_INT>=30){
    android.graphics.Insets safe=in.getInsetsIgnoringVisibility(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout());
    v.setPadding(safe.left,safe.top,safe.right,safe.bottom);
   }else v.setPadding(in.getStableInsetLeft(),in.getStableInsetTop(),in.getStableInsetRight(),in.getStableInsetBottom());return in;
  });
  setContentView(frame);
 }
 void persist(){
  prefs.edit().putBoolean("fx",sound.effects).putBoolean("voices",sound.voices).putInt("mode",sound.mode).apply();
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
  double startAim,rot;boolean pulled;
  float scale,w,h,x0,y0;
  long last;
  final Bitmap[] art=new Bitmap[2];
  final Rect crop=new Rect();
  final RectF dest=new RectF();
  final Paint brush=new Paint(Paint.ANTI_ALIAS_FLAG|Paint.FILTER_BITMAP_FLAG);
  Controls(){
   super(MainActivity.this);setLayerType(LAYER_TYPE_HARDWARE,null);
   p.setTypeface(Typeface.createFromAsset(getAssets(),"nunito.ttf"));setClickable(true);
   for(int j=0;j<2;j++)try(InputStream file=getAssets().open("crew"+j+".png")){
    art[j]=BitmapFactory.decodeStream(file);
   }catch(IOException ex){throw new IllegalStateException(ex);}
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
   rect(c,x,y+3,width,54,16,0x66061b21);rect(c,x,y,width,54,16,color);
   label(c,text,x+width/2,y+27,16,width-12,color==DARK?CREAM:DARK);
   areas.add(new RectF(x,y,x+width,y+54));actions.add(act);
  }
  void say(String tag){sound.say(g.player,tag,false);}
  void start(){
   g.begin(0);say("intro");lesson=!prefs.getBoolean("taught",false);
  }
  // Portrait uses a 360-unit short edge. Limit panel width on tablets.
  void caption(Canvas c,String text,float top,float width,float size,int bg,int ink){
   float m=w/2;
   p.setTextSize(size);
   ArrayList<String> lines=new ArrayList<>();String current="";
   for(String word:text.split(" +")){
    String next=current.isEmpty()?word:current+" "+word;
    if(p.measureText(next)>width-24&&!current.isEmpty()){lines.add(current);current=word;}else current=next;
   }
   lines.add(current);float line=size+4;
   rect(c,m-width/2,top,width,line*lines.size()+17,14,bg);
   for(int i=0;i<lines.size();i++)label(c,lines.get(i),m,top+9+line*(i+.5f),size,width-22,ink);
  }
  void pick(int delta){g.player=(g.player+delta+6)%6;g.rotation=.2;prefs.edit().putInt("golfer",g.player).apply();sound.stopVoice();}
  void illustrate(Canvas c){
   boolean menu=g.state==MENU,fly=g.state==FLIGHT,putt=g.club==7;
   boolean cup=g.state==RESULT&&g.path!=null&&"cup".equals(g.path.result);
   if(g.overhead||g.state==CARD||g.state==RESULT&&!cup||fly&&g.age>.48)return;
   int index=(g.player+1)%6,row=index%3,sheet=index/3;
   double progress=g.state==STRIKE?g.age/g.duration():0;
   int pose=menu?(drag?abs((int)round((g.rotation-rot)*1.85))%3:2):cup?2:
      fly?(putt||g.age<.035?0:2):!putt&&(g.power>.09||g.state==STRIKE)&&progress<.73?1:0;
   int left=410*pose,top=row*418;
   crop.set(left,top,left+410,top+418);
   float size=menu?min(w*.644f,h*.388f):min(w*(putt?.402f:.47f),h*.249f);
   float bx=w*renderer.ballU,by=h*renderer.ballV;
   if(!menu)size=min(size,bx*.99f);
   float x=bx-size*.945f,y=by-size*(sheet==0?.953f:.963f);
   if(menu){x=(w-size)/2;y=h*.302f-size*.5f;}
   if(menu||cup)y-=(float)(size*(cup?.068*abs(sin(g.age*7)):.009*sin(g.elapsed*2)));
   if(fly&&g.player==3&&!putt)y-=size*.065f*sin(PI*g.age/.48);
   if(pose==1&&!menu)y+=size*(float)(g.power*(g.player==2?.055:.023));
   if(putt&&!menu&&!fly&&!cup)x-=size*.09f*(float)(g.power*(1-progress));
   float fade=fly?(float)min(1,(.48-g.age)/.23):1;
   brush.setColor(0xff173e24);brush.setAlpha((int)(69*fade));
   c.drawOval(x+size*.19f,y+size*.9f,x+size*.84f,y+size*.984f,brush);
   brush.setAlpha((int)(255*fade));
   dest.set(x,y,x+size,y+size*418/410);
   c.drawBitmap(art[sheet],crop,dest,brush);
  }
  void menu(Canvas c){
   float m=w/2,b=min(w-24,436),a=m-b/2;
   float block=min(318,h*.43f),top=h-block-11;
   rect(c,a,10,b,46,20,DARK);
   label(c,"ACORN AIR   /   3D",m,33,19,b-40,CREAM);
   button(c,"‹",9,h*.31f-27,54,DARK,()->pick(-1));
   button(c,"›",w-63,h*.31f-27,54,DARK,()->pick(1));
   rect(c,a,top,b,block,23,DARK);
   label(c,role[g.player]+"    •    "+((g.player+1)%6+1)+" / 6",m,top+block*.085f,13,b-22,MINT);
   label(c,NAMES[g.player],m,top+block*.205f,min(36,block*.137f),b-28,CREAM);
   label(c,perk[g.player],m,top+block*.324f,15,b-22,GOLD);
   for(int i=0;i<3;i++){
    double[] stats=SKILL[g.player];float left=a+b*.36f,cy=top+block*(.427f+.087f*i);
    label(c,new String[]{"Power","Control","Putting"}[i],a+b*.18f,cy,14,b*.29f,MINT);
    rect(c,left,cy-4,b*.56f,8,4,0xff325961);
    rect(c,left,cy-4,b*.56f*(float)(i==1?1.27-stats[1]*.5:stats[i]/1.21),8,4,i==0?GOLD:MINT);
   }
   button(c,"Sound",a+10,h-78,b*.31f,CREAM,()->dialog=true);
   button(c,"Play as "+NAMES[g.player],a+b*.31f+18,h-78,b*.69f-28,GOLD,this::start);
  }
  void settings(Canvas c){
   c.drawColor(0xaa06232d);float m=w/2,y=h/2-209,b=min(w-20,438),l=m-b/2,r=b/2-18;
   rect(c,l,y,b,418,25,DARK);
   label(c,"CLUBHOUSE",m,y+32,22,b-30,GOLD);
   button(c,"Effects "+(sound.effects?"on":"off"),l+12,y+62,r,CREAM,()->sound.effects=!sound.effects);
   button(c,"Voices "+(sound.voices?"on":"off"),m+6,y+62,r,CREAM,()->{sound.voices=!sound.voices;sound.stopVoice();});
   button(c,"Banter · "+Audio.MODES[sound.mode],l+12,y+126,b-24,MINT,()->{sound.mode=(sound.mode+1)%4;sound.until=0;sound.stopVoice();});
   button(c,importing?"Importing…":"Import WAV ZIP",l+12,y+190,r,MINT,MainActivity.this::selectPack);
   button(c,"Test "+NAMES[g.player],m+6,y+190,r,MINT,()->sound.say(g.player,"intro",true));
   caption(c,SystemClock.uptimeMillis()<sound.until?sound.caption:"Missing a recording? Captions still work.",y+254,b-24,13,0xff204f54,CREAM);
   button(c,g.state==MENU?"How to play":"End round",l+12,y+350,r,CREAM,()->{
    if(g.state==MENU){lesson=true;dialog=false;}
    else new AlertDialog.Builder(MainActivity.this).setMessage("Leave this round?").setNegativeButton("Cancel",null)
     .setPositiveButton("Leave",(d,id)->{synchronized(g){g.state=MENU;g.overhead=false;dialog=false;lesson=false;drag=false;sound.stopVoice();}}).show();
   });
   button(c,"Done",m+6,y+350,r,GOLD,()->{dialog=false;persist();});
  }
  void tutorial(Canvas c){
   c.drawColor(0xa7062023);float m=w/2,y=h/2-177,b=min(w-24,416),l=m-b/2;
   rect(c,l,y,b,354,24,DARK);
   String[] steps={"Slide sideways to aim.","Pull down for power, then release.","Tap when the marker enters green.","Putting? Just pull and release."};
   label(c,"FLIGHT SCHOOL",m,y+38,24,b-26,GOLD);
   for(int i=0;i<4;i++){
    float cy=y+88+i*49;
    rect(c,l+12,cy-15,30,30,15,MINT);
    label(c,""+(i+1),l+27,cy,16,23,DARK);
    label(c,steps[i],m+19,cy,16,b-63,CREAM);
   }
   button(c,"Got it",l+16,y+280,b-32,MINT,()->{lesson=false;prefs.edit().putBoolean("taught",true).apply();});
  }
  void card(Canvas c){
   c.drawColor(0xa0062023);float m=w/2,y=h/2-163,b=min(w-24,442),l=m-b/2;
   rect(c,l,y,b,332,26,DARK);
   label(c,g.hole==2?"ROUND COMPLETE":"HOLE COMPLETE",m,y+32,23,b-24,GOLD);
   int sum=0,par=0;
   for(int i=0;i<3;i++){
    if(g.score[i]>0){sum+=g.score[i];par+=PAR[i];}
    float cy=y+80+37*i;
    label(c,HOLES[i],l+b*.28f,cy,17,b*.50f,CREAM);
    label(c,"Par "+PAR[i],l+b*.672f,cy,16,b*.21f,MINT);
    label(c,g.score[i]==0?"–":""+g.score[i],l+b*.885f,cy,18,b*.15f,CREAM);
   }
   label(c,sum+" shots   •   "+(sum==par?"Level par":abs(sum-par)+(sum<par?" under":" over")),m,y+197,21,b-30,GOLD);
   label(c,"Best round   "+(prefs.contains("best")?prefs.getInt("best",0)+" shots":"–"),m,y+229,15,b-26,MINT);
   button(c,"Clubhouse",l+12,y+259,b/2-18,CREAM,()->{g.state=MENU;sound.stopVoice();});
   button(c,g.hole==2?"Play again":"Next hole",m+6,y+259,b/2-18,GOLD,()->{g.begin((g.hole+1)%3);sound.until=0;sound.stopVoice();});
  }
  void course(Canvas c){
   float m=w/2,b=min(w-20,440),l=m-b/2,r=l+b;
   rect(c,l,10,b,58,18,DARK);
   label(c,(g.hole+1)+"   "+HOLES[g.hole],l+b*.29f,28,17,b*.52f,CREAM);
   label(c,"PAR "+PAR[g.hole]+"   •   SHOT "+(g.shots+(g.state==RESULT||g.state==FLIGHT?0:1)),l+b*.29f,50,13,b*.51f,MINT);
   label(c,Golf.format(g.dist()),l+b*.797f,28,20,b*.35f,GOLD);
   label(c,LIES[g.lie()],l+b*.797f,51,13,b*.35f,CREAM);
   rect(c,m-60,77,120,54,18,DARK);
   label(c,round(hypot(WX[g.hole],WZ[g.hole])*3.6)+" km/h",m+15,104,15,79,CREAM);
   c.save();c.rotate((float)toDegrees(atan2(WX[g.hole],WZ[g.hole])-(g.overhead?atan2(FX[g.hole]-g.x,FZ[g.hole]-g.z):g.aim)),m-38,104);
   label(c,"↑",m-38,104,24,27,MINT);c.restore();
   if(g.state==AIM&&!drag){
    button(c,"Menu",l,77,b/2-69,DARK,()->dialog=true);
    button(c,g.overhead?"Back":"Overview",m+69,77,b/2-69,DARK,()->g.overhead=!g.overhead);
    if(g.overhead)return;
    rect(c,l,h-145,b,134,21,DARK);
    button(c,"−",l+10,h-135,54,CREAM,()->{g.club=max(0,g.club-1);g.preview=null;});
    button(c,"+",r-64,h-135,54,CREAM,()->{g.club=min(7,g.club+1);g.preview=null;});
    label(c,CLUB[g.club],m,h-119,19,b-146,CREAM);
    label(c,round(MAX[g.club]*g.factor(g.club))+" m",m,h-96,14,b-146,MINT);
    if(g.club!=7)button(c,"Spin · "+SPIN[g.spin],l+10,h-74,b*.48f,MINT,()->g.spin=(g.spin+1)%9);
    float mid=g.club==7?m:l+b*.746f;
    label(c,g.overhead?"Tap Back to play":"Slide to aim",mid,h-57,14,b*.425f,GOLD);
    label(c,g.overhead?"Course view":g.club==7?"Pull to putt":"Pull down to swing",mid,h-36,14,b*.425f,CREAM);
   }
   if(drag||g.state==TIMING){
    float a=l+16,y=h-81,size=b-32;
    rect(c,l,h-100,b,90,18,DARK);rect(c,a,y,size,24,12,0xff326066);
    if(g.state==TIMING){
     rect(c,m-size*.09f,y,size*.18f,24,7,MINT);rect(c,m+(float)g.needle*(size/2-5)-4,y-5,8,34,4,GOLD);
     label(c,"Tap in the centre",m,h-32,16,b-20,CREAM);
    }else{
     rect(c,a,y,(float)g.power*size,24,12,GOLD);
     label(c,round(100*g.power)+"%",m,h-32,18,b-20,CREAM);
    }
   }
   if(g.state==RESULT){rect(c,l,h-110,b,52,18,DARK);label(c,g.message,m,h-84,20,b-16,GOLD);}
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
  }
  @Override protected void onDraw(Canvas c){
   super.onDraw(c);long now=SystemClock.uptimeMillis();
   synchronized(g){
    scale=min(getHeight()/540f,getWidth()/360f);if(scale<=0)return;
    w=getWidth()/scale;h=getHeight()/scale;c.save();c.scale(scale,scale);areas.clear();actions.clear();
    if(!dialog&&!lesson)tick(last==0?0:min(.08,(now-last)*.001));
    last=now;
    if(!dialog&&!lesson){illustrate(c);if(g.state==MENU)menu(c);else if(g.state==CARD)card(c);else course(c);}
    if(!dialog&&!lesson&&!drag&&!g.overhead&&now<sound.until&&(g.state==AIM||g.state==RESULT||g.state==CARD)){
     caption(c,sound.caption,g.state==CARD?max(8,h/2-254):143,min(w-22,442),13,CREAM,DARK);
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
      if(g.state==AIM&&y>h-148)return true;
      x0=x;y0=y;pulled=false;startAim=g.aim;rot=g.rotation;drag=true;break;
     case MotionEvent.ACTION_MOVE:
      if(!drag)break;
      if(g.state==MENU)g.rotation=rot+(x-x0)*.011;
      if(g.state==AIM){
       g.age=0;
       double travel=Framing.pullDistance(w,h,y0);
       g.power=min(1,max(0,(y-y0)/travel));
       if(!pulled&&g.power>.06){pulled=true;startAim=g.aim;x0=x;}
       g.aim=startAim+(x-x0)/min(w,480)*(g.club==7?.48:.93)*(pulled?.24:1);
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
