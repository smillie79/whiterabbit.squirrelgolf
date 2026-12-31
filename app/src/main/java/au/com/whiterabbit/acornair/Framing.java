package au.com.whiterabbit.acornair;

import static java.lang.Math.*;

/** Camera distances in metres. Coordinates use positive Z down the fairway. */
final class Framing {
 final float aspect,fov;
 final double half, frameWidth;
 Framing(float aspect) {
  this.aspect=max(.24f,aspect);
  fov=this.aspect<1?55:49;
  half=tan(toRadians(fov*.5));
  frameWidth=half*2*this.aspect;
 }
 double menuDistance(){return max(3.36/(half*2*.51),4.65/frameWidth);}
 double distance(boolean putt){
  return max((putt?4.7:6.38)/frameWidth,(putt?3.86:5.45)/half);
 }
 double offset(boolean putt){return (putt?.174:.18)*distance(putt)*frameWidth;}
 double overviewHeight(double metres){
  return max(29,(metres+16)/(2*half*.46)+7);
 }
 static double pullDistance(double width,double height,double start){
  return max(36,min(min(width*.5,height*.275),height-start-18));
 }
}
