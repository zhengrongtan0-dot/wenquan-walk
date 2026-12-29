// Keep all source polygons intact. All consumers use the same model layer.
import layout from './layout.json' with {type:'json'}
import places from './places.json' with {type:'json'}
import fitted from './footprints.json' with {type:'json'}
export const sourceSites={...layout.P,...places.recut,...places.extra}
export const sites={...sourceSites,...fitted.sites}
