import {eastWidth,eastDrive} from './arts-plan.js'
// Diameters in model metres. The two short pinches at the library and at
// No. 10 preserve the wall lines as well as the axes of the through roads.
export function roadSpan(id,j,length){
 if(id===54&&j===length-1||id===31&&j===2||id===45&&j===3)return 0
 if(id===26||id===1&&j>=10&&j<eastDrive.length+8)return eastWidth
 if(id===33&&j>=7&&j<=9)return 6.58
 if(id===25&&j===25)return 7.54
 return [1,25,26,33,34,48,49,51].includes(id)?8.37:5.83
}
