package au.com.whiterabbit.acornair;

import android.content.res.AssetManager;
import android.opengl.GLSurfaceView;
import android.opengl.Matrix;
import static android.opengl.GLES30.*;
import java.io.*;
import java.nio.*;
import javax.microedition.khronos.egl.EGLConfig;
import javax.microedition.khronos.opengles.GL10;
import static java.lang.Math.*;
import static au.com.whiterabbit.acornair.Golf.*;

final class Scene implements GLSurfaceView.Renderer {
 private final AssetManager assets;
 private final Golf g;
 private float aspect;
 private Framing fit;
 private float shift;
 private int program,matrix,model,tint,eye,ground=-1;
 private final float[] proj=new float[16],view=new float[16],vp=new float[16],actor=new float[16],local=new float[16],world=new float[16];
 private Mesh[] shapes;
 private int[] parts,colors;
 private float[] poses;
 private Mesh terrain;
 private final float[] trail={1,.8f,.2f};
 private static final String VERT="#version 300 es\n"+
  "layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec3 paint;"+
  "uniform mat4 vp,m;uniform vec3 rgb,eye;out vec3 col;"+
  "void main(){vec4 w=m*vec4(p,1.);gl_Position=vp*w;vec3 a=normalize(transpose(inverse(mat3(m)))*n);"+
  "float k=.70+.39*max(0.,dot(a,normalize(vec3(-.55,.91,.64))))+.09*a.y;"+
  "vec3 c=(rgb.r<0.?paint:rgb)*k;float fog=smoothstep(68.,405.,length(eye-w.xyz));col=mix(c,vec3(.78,.91,.93),fog);}";
 private static final String FRAG="#version 300 es\nprecision mediump float;in vec3 col;out vec4 pixel;void main(){pixel=vec4(col,1.);}";
 static int shader(int type,String src){
  int s=glCreateShader(type);glShaderSource(s,src);glCompileShader(s);
  int[] ok={0};glGetShaderiv(s,GL_COMPILE_STATUS,ok,0);if(ok[0]==0)throw new IllegalStateException(glGetShaderInfoLog(s));return s;
 }
 static class Mesh {
  int[] ids=new int[2];int count,type;
  Mesh(FloatBuffer vertices,Buffer indices,boolean land){
   glGenBuffers(2,ids,0);glBindBuffer(GL_ARRAY_BUFFER,ids[0]);glBufferData(GL_ARRAY_BUFFER,vertices.remaining()*4,vertices,GL_STATIC_DRAW);
   glBindBuffer(GL_ELEMENT_ARRAY_BUFFER,ids[1]);count=indices.remaining();type=land?GL_UNSIGNED_INT:GL_UNSIGNED_SHORT;
   glBufferData(GL_ELEMENT_ARRAY_BUFFER,count*(land?4:2),indices,GL_STATIC_DRAW);
  }
  void draw(){
   boolean land=type==GL_UNSIGNED_INT;int stride=land?36:24;
   glBindBuffer(GL_ARRAY_BUFFER,ids[0]);glBindBuffer(GL_ELEMENT_ARRAY_BUFFER,ids[1]);
   glVertexAttribPointer(0,3,GL_FLOAT,false,stride,0);glVertexAttribPointer(1,3,GL_FLOAT,false,stride,12);
   if(land){glEnableVertexAttribArray(2);glVertexAttribPointer(2,3,GL_FLOAT,false,stride,24);}else glDisableVertexAttribArray(2);
   glDrawElements(GL_TRIANGLES,count,type,0);
  }
 }
 static ByteBuffer direct(int n){return ByteBuffer.allocateDirect(n).order(ByteOrder.nativeOrder());}
 Scene(AssetManager a,Golf game){assets=a;g=game;}
 public void onSurfaceCreated(GL10 unused,EGLConfig cfg){
  program=glCreateProgram();glAttachShader(program,shader(GL_VERTEX_SHADER,VERT));glAttachShader(program,shader(GL_FRAGMENT_SHADER,FRAG));glLinkProgram(program);
  int[] ok={0};glGetProgramiv(program,GL_LINK_STATUS,ok,0);if(ok[0]==0)throw new IllegalStateException(glGetProgramInfoLog(program));
  glUseProgram(program);glEnable(GL_DEPTH_TEST);glEnableVertexAttribArray(0);glEnableVertexAttribArray(1);
  matrix=glGetUniformLocation(program,"vp");model=glGetUniformLocation(program,"m");tint=glGetUniformLocation(program,"rgb");eye=glGetUniformLocation(program,"eye");
  ground=-1;terrain=null;
  try(DataInputStream in=new DataInputStream(new BufferedInputStream(assets.open("players.bin"),65536))){
   shapes=new Mesh[in.readInt()];
   for(int i=0;i<shapes.length;i++){
    int n=in.readInt()*6;FloatBuffer v=direct(n*4).asFloatBuffer();while(v.hasRemaining())v.put(in.readFloat());v.rewind();
    ShortBuffer s=direct(in.readInt()*2).asShortBuffer();while(s.hasRemaining())s.put(in.readShort());s.rewind();
    shapes[i]=new Mesh(v,s,false);
   }
   parts=new int[in.readInt()];for(int i=0;i<parts.length;i++)parts[i]=in.readInt();
   colors=new int[6*162*parts.length];poses=new float[16*colors.length];
   for(int i=0;i<colors.length;i++){colors[i]=in.readInt();if(colors[i]!=0)for(int j=0;j<16;j++)poses[i*16+j]=in.readFloat();}
  }catch(IOException ex){throw new IllegalStateException(ex);}
 }
 public void onSurfaceChanged(GL10 ignored,int w,int h){glViewport(0,0,w,h);aspect=(float)w/max(h,1);fit=new Framing(aspect);}
 void buildGround(){
  if(terrain!=null)glDeleteBuffers(2,terrain.ids,0);
  ground=g.hole;Course c=g.c;
  int[] palette={0x91ce56,0x82c94d,0x64b848,0x9add62,0x49953d,0x347046,0x648635,0xffdb8e,0x27afcf};
  int w=321,h=561;
  FloatBuffer vb=direct(w*h*36).asFloatBuffer();IntBuffer ib=direct((w-1)*(h-1)*24).asIntBuffer();
  for(int r=0;r<h;r++)for(int q=0;q<w;q++){
   int x=q-160,z=r-48,l=c.lie(x,z),color=palette[l];
   float y=(float)c.y(x,z),k=l==1&&(r/7)%2==1?.923f:1;
   if(l==8)y=max(y,-.6f);
   vb.put(x).put(y).put(-z).put((float)(c.y(x-1,z)-c.y(x+1,z))).put(2).put((float)(c.y(x,z+1)-c.y(x,z-1)));
   vb.put(k*(color>>16)/255f).put(k*((color>>8)&255)/255f).put(k*(color&255)/255f);
   if(q+1<w&&r+1<h){int i=r*w+q;ib.put(i).put(i+1).put(i+w).put(i+1).put(i+w+1).put(i+w);}
  }
  vb.rewind();ib.rewind();terrain=new Mesh(vb,ib,true);
 }
 void camera(double x,double y,double z,double tx,double ty,double tz,float fov){
  Matrix.perspectiveM(proj,0,fov,aspect,.055f,1100);proj[9]=shift;
  Matrix.setLookAtM(view,0,(float)x,(float)y,(float)-z,(float)tx,(float)ty,(float)-tz,0,1,0);
  Matrix.multiplyMM(vp,0,proj,0,view,0);glUniformMatrix4fv(matrix,1,false,vp,0);glUniform3f(eye,(float)x,(float)y,(float)-z);
 }
 void paint(Mesh mesh,int color){
  glUniformMatrix4fv(model,1,false,world,0);
  if(color<0)glUniform3f(tint,-1,0,0);else glUniform3f(tint,(color>>16)/255f,((color>>8)&255)/255f,(color&255)/255f);
  mesh.draw();
 }
 void oval(double x,double y,double z,double a,double b,double d,int color){
  Matrix.setIdentityM(world,0);Matrix.translateM(world,0,(float)x,(float)y,(float)-z);
  Matrix.scaleM(world,0,(float)a,(float)b,(float)d);paint(shapes[7],color);
 }
 void golfer(double x,double y,double z,double yaw,float scale,int frame){
  Matrix.setIdentityM(actor,0);Matrix.translateM(actor,0,(float)x,(float)y,(float)-z);
  Matrix.rotateM(actor,0,(float)toDegrees(yaw),0,1,0);Matrix.scaleM(actor,0,scale,scale,scale);
  int start=(g.player*162+frame)*parts.length;
  for(int j=0;j<parts.length;j++){
   int pos=start+j;if(colors[pos]==0)continue;
   Matrix.multiplyMM(world,0,actor,0,poses,pos*16);paint(shapes[parts[j]],colors[pos]-1);
  }
 }
 public void onDrawFrame(GL10 gl){
  synchronized(g){render();}
 }
 void render(){
  glClearColor(.42f,.8f,.93f,1);glClear(GL_COLOR_BUFFER_BIT|GL_DEPTH_BUFFER_BIT);
  if(fit==null)return;
  shift=0;
  if(g.state==MENU){
   if(aspect<1){
    shift=-.38f;
    camera(0,1.18,-fit.menuDistance(),0,1.18,0,fit.fov);
   }else camera(0,1.54,-5.65,aspect*.63,1.04,0,34);
   oval(0,-.38,0,9,.29,8,0x58a847);oval(0,-.115,0,1.77,.14,1.44,0xb6e670);
   oval(-.1,.016,0,.89,.02,.49,0x538840);
   for(int j=-4;j<=4;j++)oval(j*2,2.55+sin(j)*.5,6,1.35,.28,.42,0xfff8dd);
   golfer(0,0,0,g.rotation+.06*sin(g.elapsed),1,(int)(g.elapsed*12)%48);return;
  }
  if(ground!=g.hole)buildGround();
  Course c=g.c;int h=g.hole;double s=sin(g.aim),co=cos(g.aim),x=g.x,z=g.z,y=c.y(x,z),dist=g.dist();
  boolean fly=g.state==FLIGHT,win=(g.state==RESULT||g.state==CARD)&&g.path.result.equals("cup");
  boolean putt=g.club==7;
  if(fly){int j=min(g.path.end,(int)(g.age*1.55/DT));x=g.path.x[j];y=g.path.y[j];z=g.path.z[j];}
  if(win){x=FX[h];z=FZ[h];y=c.y(x,z);}
  double back=putt?3.9:8.4,up=putt?2.05:4.35;
  double tx=x,tz=z,ty=y;
  if(fly&&g.age<.42){
   double u=min(1,g.age/.42);u*=u;tx=g.x+(x-g.x)*u;tz=g.z+(z-g.z)*u;ty=c.y(g.x,g.z)+(y-c.y(g.x,g.z))*u;
  }
  if(g.overhead){
   double mx=(g.x+FX[h])*.5,mz=(g.z+FZ[h])*.5;
   double yaw=atan2(FX[h]-g.x,FZ[h]-g.z);
   camera(mx-2*sin(yaw),fit.overviewHeight(dist),mz-2*cos(yaw),mx,1,mz,fit.fov);
  }else if(aspect<1){
   // Offset the rig together so the full tail and club stay inside the portrait view.
   double follow=fly?min(1,max(0,(g.age-.28)/.5)):0;
   follow=follow*follow*(3-2*follow);
   double d=fit.distance(putt),pitch=toRadians(putt?26:20);
   double side=win?.65:fit.offset(putt)*(1-follow);
   double xx=tx-co*side,zz=tz+s*side;
   shift=(float)(.26-.16*follow);
   camera(xx-d*cos(pitch)*s,ty+d*sin(pitch),zz-d*cos(pitch)*co,xx,ty,zz,fit.fov);
  }else camera(tx-s*back+.32*co,ty+up,tz-co*back-.32*s,tx+s*(fly?3:putt?3:9),ty+(fly?0:.67),tz+co*(fly?3:putt?3:9),49);
  Matrix.setIdentityM(world,0);paint(terrain,-1);
  for(float[] t:c.trees){
   double a=t[0],b=t[1],d=(a-tx)*s+(b-tz)*co,lat=abs((a-tx)*co-(b-tz)*s);
   if(!g.overhead&&(d<2||d>230||lat>d*aspect*.62+12))continue;
   oval(a,t[2]+t[3]*.31,b,.31,t[3]*.36,.31,0x80542e);
   oval(a,t[2]+t[3]*.73,b,t[4],t[3]*.35,t[4],t[3]>9?0x257351:0x348a45);
  }
  double fx=FX[h],fz=FZ[h],fy=c.y(fx,fz),k=max(.86,min(5,hypot(fx-x,fz-z)/35));
  oval(fx,fy+.018,fz,.34,.025,.34,0x142029);
  if(!putt||!fly){
   oval(fx,fy+1.55*k,fz,.04*k,1.6*k,.04*k,0xffffff);
   oval(fx+.46*k,fy+2.92*k,fz,.61*k,.29*k,.1*k,0xff4726);
  }
  if(!g.overhead&&(!fly||g.age<.75)){
   double side=putt?1.25:1.75,a=(win?fx:g.x)-co*side,b=(win?fz:g.z)+s*side;
   int base=48+(putt?49:0);
   double p=g.power;
   if(g.state==STRIKE)p*=pow(max(0,1-g.age/g.duration()),1.35);
   int frame=win?146+((int)(g.age*12)%16):fly?base+25+min(24,(int)(g.age/.022)):base+(int)round(24*p);
   oval(a,c.y(a,b)+.01,b,.6,.04,.39,0x376432);
   golfer(a,c.y(a,b)-.025+(win?.29*abs(sin(g.age*6)):0),b,win?-g.aim:PI/2-g.aim,putt?.72f:1,frame);
  }
  if(!win){
   double rad=g.overhead?max(.4,dist*.014):putt?.09:.145;
   oval(x,c.y(x,z)+.025,z,rad*1.35,.018,rad,0x253e28);
   oval(x,y+rad,z,rad,rad,rad,0xfffcec);
  }
  if(g.state==AIM||g.state==TIMING){
   g.guide();Path p=g.preview;int end=p.land>0?p.land:p.end;
   for(int j=0;j<=end;j+=max(1,end/35)){
    double r=g.overhead?max(.17,dist*.003):max(.032,hypot(p.x[j]-x,p.z[j]-z)*.004);
    oval(p.x[j],p.y[j]+.09,p.z[j],r,r,r,0xffec9a);
   }
   double r=putt?.09:max(.3,hypot(p.x[end]-x,p.z[end]-z)*.014);
   oval(p.x[end],p.y[end]+.08,p.z[end],r,.07,r,0xff961c);
  }
 }
}
