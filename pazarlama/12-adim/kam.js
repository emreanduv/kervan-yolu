(function(){const R=renderer,_r=R.render.bind(R);const V=THREE.Vector3;
R.render=function(s,c){try{if(c===camera&&truck&&trailer){const tp=(truck.g||truck).getWorldPosition(new V()),rp=(trailer.g||trailer).getWorldPosition(new V());
 const f=tp.clone().sub(rp);f.y=0;if(f.lengthSq()<1e-4)f.set(0,0,1);f.normalize().negate();const side=new V(-f.z,0,f.x);
 camera.position.copy(tp).addScaledVector(f,11).addScaledVector(side,8).add(new V(0,3.2,0));
 camera.fov=42;camera.updateProjectionMatrix();camera.lookAt(tp.clone().addScaledVector(f,-4).add(new V(0,1.6,0)));camera.updateMatrixWorld()}}catch(e){}
 return _r(s,c)}})();
