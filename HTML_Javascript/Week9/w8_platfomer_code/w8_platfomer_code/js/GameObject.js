class GameObject {
 constructor(x=0,y=0,w=32,h=32){this.x=x;this.y=y;this.w=w;this.h=h;this.vx=0;this.vy=0;}
 get right(){return this.x+this.w;} get bottom(){return this.y+this.h;}
 overlaps(other){return hit(this,other);}
}
