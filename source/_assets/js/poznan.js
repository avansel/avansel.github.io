// Longitudes and latitudes are camera angles in each JPEG, in degrees.
// The two example north references align the axis of the wooden walkway.
const sphere = (id, lat, lng, fov) => ({
  id, type:'sphere', options:{minFov:12}, source:'/assets/images/poznan/'+id+'.jpg', view:{lat,lng,fov}
})
export const avenue = sphere('avenue', 5, 273.5, 71)
export const square = {...sphere('square', 6, 174, 70), northLng:83.1}
export const fountain = {...sphere('fountain', 9, 223, 88), northLng:123.1}
export const market = sphere('market', 10, 31, 70)
export const names = {
  avenue:'Aleje Marcinkowskiego', square:'Plac Wolności', fountain:'Fontanna Wolności', market:'Stary Rynek'
}
export const walk = {navigation:'walkthrough', transition:{type:'walk-in', duration:0.9}}
export const onward = {id:'path', target:'fountain', label:'Fontanna Wolności',
  lat:-2.38, lng:173.12, reverseHotspotId:'return', ...walk}
export const back = {id:'return', target:'square', label:'Plac Wolności',
  lat:-5.01, lng:33.08, reverseHotspotId:'path', ...walk}

export const route = [
  {...avenue, hotspots:[
    {id:'plaza', label:'Plac Wolności', target:'square', lat:2.47, lng:273.38, reverseHotspotId:'trees'}
  ]},
  {...square, hotspots:[
    {id:'trees', label:'Aleje Marcinkowskiego', target:'avenue', lat:-0.35, lng:149.68, reverseHotspotId:'plaza'},
    onward
  ]},
  {...fountain, hotspots:[
    back,
    {id:'town', label:'Stary Rynek', target:'market', lat:-1.61, lng:218.24, reverseHotspotId:'glass'}
  ]},
  {...market, hotspots:[
    {id:'glass', label:'Fontanna Wolności', target:'fountain', lat:1.3, lng:357.26,
      reverseHotspotId:'town', arrival:{lat:2,lng:45.38,fov:80}}
  ]}
]
