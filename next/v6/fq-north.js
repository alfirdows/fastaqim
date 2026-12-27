/* True north for the Qibla compass (26 Dec 2026). A phone's compass points to MAGNETIC north; the Qibla angle is from TRUE north.
   The difference (declination) is worked out on the phone from the World Magnetic Model 2025 (NOAA/NCEI and BGS, public domain, valid to the end of 2029).
   Method follows the published WMM formulas; checked against the "geomagnetism" package (Apache-2.0). */
(function(){'use strict';
const E=2025,N=12,G=[0,-29351.8,-1410.8,-2556.6,2951.1,1649.3,1361,-2404.1,1243.8,453.6,895,799.5,55.7,-281.1,12.1,-233.2,368.9,187.2,-138.7,-142,20.9,64.4,63.8,76.9,-115.7,-40.9,14.9,-60.7,79.5,-77,-8.8,59.3,15.8,2.5,-11.1,14.2,23.2,10.8,-17.5,2,-21.7,16.9,15,-16.8,0.9,4.6,7.8,3,-0.2,-2.5,-13.1,2.4,8.6,-8.7,-12.9,-1.3,-6.4,0.2,2,-1,-0.6,-0.9,1.5,0.9,-2.7,-3.9,2.9,-1.5,-2.5,2.4,-0.6,-0.1,-0.6,-0.1,1.1,-1,-0.2,2.6,-2,-0.2,0.3,1.2,-1.3,0.6,0.6,0.5,-0.1,-0.4,-0.2,-1.3,-0.7],H=[0,0,4545.4,0,-3133.6,-815.1,0,-56.6,237.5,-549.5,0,278.6,-133.9,212,-375.6,0,45.4,220.2,-122.9,43,106.1,0,-18.4,16.8,48.8,-59.8,10.9,72.7,0,-48.9,-14.4,-1,23.4,-7.4,-25.1,-2.3,0,7.1,-12.6,11.4,-9.7,12.7,0.7,-5.2,3.9,0,-24.8,12.2,8.3,-3.3,-5.2,7.2,-0.6,0.8,10,0,3.3,0,2.4,5.3,-9.1,0.4,-4.2,-3.8,0.9,-9.1,0,0,2.9,-0.6,0.2,0.5,-0.3,-1.2,-1.7,-2.9,-1.8,-2.3,0,-1.3,0.7,1,-1.4,0,0.6,-0.1,0.8,0.1,-1,0.1,0.2],DG=[0,12,9.7,-11.6,-5.2,-8,-1.3,-4.2,0.4,-15.6,-1.6,-2.4,-6,5.6,-7,0.6,1.4,0,0.6,2.2,0.9,-0.2,-0.4,0.9,1.2,-0.9,0.3,0.9,0,-0.1,-0.1,0.5,-0.1,-0.8,-0.8,0.8,-0.1,0.2,0,0.5,-0.1,0.3,0.2,0,0.2,0,-0.1,0.1,0.3,-0.3,0,0.3,-0.1,0.1,-0.1,0.1,0,0.1,0.1,0,-0.3,0,-0.1,-0.1,0,0,0,0,0,0,0,-0.1,0,0,-0.1,-0.1,-0.1,-0.1,0,0,0,0,0,0,0.1,0,0,0,-0.1,0,-0.1],DH=[0,0,-21.5,0,-27.7,-12.1,0,4,-0.3,-4.1,0,-1.1,4.1,1.6,-4.4,0,-0.5,2.2,0.4,1.7,1.9,0,0.3,-1.6,-0.4,0.9,0.7,0.9,0,0.6,0.5,-0.8,0,-1,0.6,-0.2,0,-0.2,0.5,-0.4,0.4,-0.5,-0.6,0.3,0.2,0,-0.3,0.3,-0.3,0.3,0.2,-0.1,-0.2,0.4,0.1,0,0,0,-0.2,0.1,-0.1,0.1,0,-0.1,0.2,0,0,0,0.1,0,0.1,0,0,0.1,0,0,0,0,0,0,0,-0.1,0.1,0,0,0,0,0,0,0,-0.1];
/* degrees east of true north that a compass needle points at this place */
window.fqDeclination=function(lat,lng,date){const r=Math.PI/180,d=date||new Date(),yr=d.getUTCFullYear()+(d-Date.UTC(d.getUTCFullYear()))/31536e6,dy=Math.max(0,Math.min(5,yr-E));
 lat=Math.max(-89.9,Math.min(89.9,lat));
 /* place on the earth's ellipsoid, as a point on a sphere */
 const a=6378.137,b=6356.7523142,e2=1-b*b/(a*a),sl=Math.sin(lat*r),cl=Math.cos(lat*r),rc=a/Math.sqrt(1-e2*sl*sl),xp=rc*cl,zp=rc*(1-e2)*sl,R=Math.hypot(xp,zp),x=zp/R,z=xp/R,ph=Math.asin(x)/r;
 const P=[1],D=[0],S=[1];let n,m,i,i1,i2,k;
 for(n=1;n<=N;n++)for(m=0;m<=n;m++){i=n*(n+1)/2+m;i2=(n-1)*n/2+m;
  if(n===m){i1=i2-1;P[i]=z*P[i1];D[i]=z*D[i1]+x*P[i1]}
  else if(m>n-2||n===1){P[i]=x*P[i2];D[i]=x*D[i2]-z*P[i2]}
  else{i1=(n-2)*(n-1)/2+m;k=((n-1)*(n-1)-m*m)/((2*n-1)*(2*n-3));P[i]=x*P[i2]-k*P[i1];D[i]=x*D[i2]-z*P[i2]-k*D[i1]}}
 let X=0,Y=0,Z=0;
 for(n=1;n<=N;n++){const p=Math.pow(6371.2/R,n+2);for(m=0;m<=n;m++){i=n*(n+1)/2+m;S[i]=m?S[i-1]*Math.sqrt((n-m+1)*(m===1?2:1)/(n+m)):S[(n-1)*n/2]*(2*n-1)/n;
  const g=G[i]+dy*DG[i],h=H[i]+dy*DH[i],c=Math.cos(m*lng*r),s=Math.sin(m*lng*r),q=P[i]*S[i],dq=-D[i]*S[i];
  Z-=p*(g*c+h*s)*(n+1)*q;Y+=p*(g*s-h*c)*m*q;X-=p*(g*c+h*s)*dq}}
 Y/=Math.cos(ph*r);const t=(ph-lat)*r;X=X*Math.cos(t)-Z*Math.sin(t);
 return Math.atan2(Y,X)/r};
})();
