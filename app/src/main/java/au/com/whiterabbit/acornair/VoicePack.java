package au.com.whiterabbit.acornair;

import java.io.*;
import java.util.*;
import java.util.zip.*;
import java.nio.file.Files;
import java.nio.file.StandardCopyOption;

final class VoicePack {
 // Import only the 1,440 known player/line combinations. Keep other existing clips.
 static int install(InputStream stream, File dir, Set<String> allowed)throws IOException{
  int count=0,entries=0;long total=0;
  try(ZipInputStream z=new ZipInputStream(new BufferedInputStream(stream))){
   ZipEntry e;byte[] buf=new byte[32768];
   while((e=z.getNextEntry())!=null){
    if(++entries>3500)throw new IOException("Too many ZIP entries");
    String name=e.getName().toLowerCase(Locale.ROOT);
    if(name.startsWith("voices/"))name=name.substring(7);
    boolean accept=allowed.contains(name);
    File target=accept?new File(dir,name):null,temp=null;
    if(accept){target.getParentFile().mkdirs();temp=File.createTempFile("take",".tmp",target.getParentFile());}
    try{
     int size=0;byte[] hdr=new byte[12];
     try(OutputStream out=accept?new FileOutputStream(temp):null){
      int n;while((n=z.read(buf))!=-1){
       if(size<12)System.arraycopy(buf,0,hdr,size,Math.min(n,12-size));
       size+=n;total+=n;
       if(size>8000000||total>2000000000L)throw new IOException("Audio pack too large");
       if(accept)out.write(buf,0,n);
      }
     }
     if(accept&&size>44&&new String(hdr,0,4,"US-ASCII").equals("RIFF")&&new String(hdr,8,4,"US-ASCII").equals("WAVE")){
      Files.move(temp.toPath(),target.toPath(),StandardCopyOption.REPLACE_EXISTING);count++;
     }
    }finally{if(temp!=null)temp.delete();}
   }
  }
  return count;
 }
}
