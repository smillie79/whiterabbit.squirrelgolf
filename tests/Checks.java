package au.com.whiterabbit.acornair;
import java.nio.file.*;
import java.util.*;
import java.io.*;
import java.util.zip.*;
import static au.com.whiterabbit.acornair.Golf.*;
public class Checks {
 static void check(boolean test){if(!test)throw new AssertionError();}
 public static void main(String...args)throws Exception{
  java.nio.file.Path root=Paths.get(args[0]),dir=Files.createTempDirectory("acorn-test");
  Set<String> allowed=new HashSet<>();
  for(String line:Files.readAllLines(root.resolve("lines.tsv"))){
   String id=line.split("\t")[0];
   for(String player:NAMES){
    String p=player.toLowerCase(Locale.ROOT);
    if(!id.startsWith("intro_")||id.equals("intro_"+p))allowed.add(p+"/"+id+".wav");
   }
  }
  check(allowed.size()==1440);
  ByteArrayOutputStream data=new ByteArrayOutputStream();
  byte[] sample=Files.readAllBytes(root.resolve("../res/raw/putt.wav"));
  try(ZipOutputStream out=new ZipOutputStream(data)){
   for(String name:new String[]{"voices/rusty/intro_rusty.wav","pip/new_001.wav","ace/intro_pip.wav","unlisted.wav","../escape.wav","tank/game_001.wav"}){
    out.putNextEntry(new ZipEntry(name));out.write(name.startsWith("tank/")?new byte[100]:sample);out.closeEntry();
   }
  }
  check(VoicePack.install(new ByteArrayInputStream(data.toByteArray()),dir.toFile(),allowed)==2);
  check(Arrays.equals(sample,Files.readAllBytes(dir.resolve("rusty/intro_rusty.wav"))));
  check(Arrays.equals(sample,Files.readAllBytes(dir.resolve("pip/new_001.wav"))));
  for(java.nio.file.Path f:Files.walk(dir).sorted(Comparator.reverseOrder()).toArray(java.nio.file.Path[]::new))Files.delete(f);
  System.out.println("PASS: voice allowlist and ZIP import");
  Course[] courses=new Course[3];
  for(int h=0;h<3;h++)courses[h]=new Course(Files.newInputStream(root.resolve("hole"+h+".bin")));
  Golf g=new Golf(courses);check(g.state==MENU&&g.player==5);g.begin(1);g.aim=0;g.club=5;g.power=1;g.release();check(g.state==TIMING);
  g.strike(0);check(g.state==STRIKE&&g.shots==0);
  for(int j=0;j<2500&&g.state!=AIM;j++)g.step(.02);
  check(g.state==AIM&&g.shots==2&&g.x==0&&g.z==0);
  g.begin(0);g.aim=0;g.club=3;
  double[] range=new double[9],side=new double[9];
  for(int i=0;i<9;i++){g.spin=i;Golf.Path p=g.simulate(.83,0);range[i]=p.z[p.end]-p.z[p.land];side[i]=p.x[p.end];}
  check(range[1]<range[0]&&range[0]<range[2]&&side[3]<side[0]&&side[4]>side[0]);
  System.out.println("PASS: initial selection, impact, penalty, nine spin settings");
 }
}
