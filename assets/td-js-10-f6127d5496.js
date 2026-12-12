/* تدبّر — كاتب xlsx صغير بلا مكتبات ولا خوادم خارجية (CSP-safe): ملف ZIP بلا ضغط + XML.
   window.tdXlsx.build(sheets) → Uint8Array. sheet: {name, rtl, widths:[..], rows:[[cell,...]], merges:['A1:D1']}
   cell: نص | رقم | {v, s:'title'|'hd'|'ok'|'bad'|'na'|'txt'|'num'|'sub'}  — الأخضر/الأحمر يبقى تعبئة خلية حقيقية. */
(function(){'use strict';
var ST={title:1,hd:2,ok:3,bad:4,na:5,txt:6,num:7,sub:8,mid:9};
function crcTable(){var t=[],c,n,k;for(n=0;n<256;n++){c=n;for(k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t}
var CT=crcTable();function crc(b){var c=0xFFFFFFFF;for(var i=0;i<b.length;i++)c=CT[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0}
var enc=new TextEncoder();
function esc(s){return String(s==null?'':s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function col(i){var s='';i++;while(i>0){var m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=Math.floor((i-1)/26)}return s}
function safeName(n,used){n=String(n||'ورقة').replace(/[\[\]:*?\/\\]/g,'-').slice(0,31)||'ورقة';var b=n,k=2;while(used[n.toLowerCase()]){n=b.slice(0,28)+' '+(k++)}used[n.toLowerCase()]=1;return n}
function sheetXml(sh){var rows=sh.rows||[],x='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'+(sh.landscape?'<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>':'')+'<sheetViews><sheetView workbookViewId="0"'+(sh.rtl!==false?' rightToLeft="1"':'')+'/></sheetViews><sheetFormatPr defaultRowHeight="18"/>';
  if(sh.widths&&sh.widths.length){x+='<cols>'+sh.widths.map(function(w,i){return'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+w+'" customWidth="1"/>'}).join('')+'</cols>'}
  x+='<sheetData>';rows.forEach(function(r,ri){x+='<row r="'+(ri+1)+'">';(r||[]).forEach(function(c,ci){if(c==null||c==='')return;var o=(typeof c==='object')?c:{v:c},v=o.v,s=o.s?ST[o.s]:(typeof v==='number'?7:6),ref=col(ci)+(ri+1);
      if(typeof v==='number'&&isFinite(v))x+='<c r="'+ref+'" s="'+s+'"><v>'+v+'</v></c>';else x+='<c r="'+ref+'" s="'+s+'" t="inlineStr"><is><t xml:space="preserve">'+esc(v)+'</t></is></c>'});x+='</row>'});
  x+='</sheetData>';if(sh.merges&&sh.merges.length)x+='<mergeCells count="'+sh.merges.length+'">'+sh.merges.map(function(m){return'<mergeCell ref="'+m+'"/>'}).join('')+'</mergeCells>';
  return x+'<pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/>'+'<pageSetup paperSize="9" orientation="'+(sh.landscape?'landscape':'portrait')+'"'+(sh.landscape?' fitToWidth="1"':'')+' fitToHeight="0"/></worksheet>'}
function fill(rgb){return'<fill><patternFill patternType="solid"><fgColor rgb="FF'+rgb+'"/><bgColor indexed="64"/></patternFill></fill>'}
function styles(){var font=function(b,sz,rgb){return'<font>'+(b?'<b/>':'')+'<sz val="'+sz+'"/><color rgb="FF'+rgb+'"/><name val="Arial"/><family val="2"/></font>'};
  var fonts=[font(0,11,'000000'),font(1,15,'0D4F5E'),font(1,11,'FFFFFF'),font(0,11,'006100'),font(0,11,'9C0006'),font(0,11,'455A64'),font(1,11,'0D4F5E'),font(0,11,'7A4F01')];
  var fills=['<fill><patternFill patternType="none"/></fill>','<fill><patternFill patternType="gray125"/></fill>',fill('0D4F5E'),fill('C6EFCE'),fill('FFC7CE'),fill('ECEFF1'),fill('E3F1F4'),fill('FFF1C2')];
  var bd='<border><left style="thin"><color rgb="FFB0BEC5"/></left><right style="thin"><color rgb="FFB0BEC5"/></right><top style="thin"><color rgb="FFB0BEC5"/></top><bottom style="thin"><color rgb="FFB0BEC5"/></bottom><diagonal/></border>';
  var al='<alignment horizontal="right" vertical="center" wrapText="1" readingOrder="2"/>';
  function xf(f,fl,b){return'<xf numFmtId="0" fontId="'+f+'" fillId="'+fl+'" borderId="'+b+'" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">'+al+'</xf>'}
  return'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="'+fonts.length+'">'+fonts.join('')+'</fonts><fills count="'+fills.length+'">'+fills.join('')+'</fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>'+bd+'</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="10">'+
   [xf(0,0,0),xf(1,0,0),xf(2,2,1),xf(3,3,1),xf(4,4,1),xf(5,5,1),xf(0,0,1),xf(0,0,1),xf(6,6,1),xf(7,7,1)].join('')+'</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>'}
function zip(files){var chunks=[],cd=[],off=0;
  function u16(n){return[n&255,(n>>>8)&255]}function u32(n){return[n&255,(n>>>8)&255,(n>>>16)&255,(n>>>24)&255]}
  files.forEach(function(f){var nm=enc.encode(f.n),d=typeof f.d==='string'?enc.encode(f.d):f.d,c=crc(d);
    var h=[].concat(u32(0x04034b50),u16(20),u16(0x0800),u16(0),u16(0),u16(0x21),u32(c),u32(d.length),u32(d.length),u16(nm.length),u16(0));
    chunks.push(new Uint8Array(h),nm,d);
    cd.push([].concat(u32(0x02014b50),u16(20),u16(20),u16(0x0800),u16(0),u16(0),u16(0x21),u32(c),u32(d.length),u32(d.length),u16(nm.length),u16(0),u16(0),u16(0),u16(0),u32(0),u32(off)),nm);
    off+=h.length+nm.length+d.length});
  var cds=0;var cdb=[];cd.forEach(function(p){var a=p instanceof Uint8Array?p:new Uint8Array(p);cdb.push(a);cds+=a.length});
  var end=new Uint8Array([].concat(u32(0x06054b50),u16(0),u16(0),u16(files.length),u16(files.length),u32(cds),u32(off),u16(0)));
  var all=chunks.concat(cdb,[end]),n=0;all.forEach(function(a){n+=a.length});var out=new Uint8Array(n),p=0;all.forEach(function(a){out.set(a,p);p+=a.length});return out}
function build(sheets){var used={},names=sheets.map(function(s){return safeName(s.name,used)});
  var files=[{n:'[Content_Types].xml',d:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'+sheets.map(function(_,i){return'<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'}).join('')+'</Types>'},
   {n:'_rels/.rels',d:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'},
   {n:'xl/workbook.xml',d:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><bookViews><workbookView/></bookViews><sheets>'+names.map(function(n,i){return'<sheet name="'+esc(n)+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>'}).join('')+'</sheets></workbook>'},
   {n:'xl/_rels/workbook.xml.rels',d:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+sheets.map(function(_,i){return'<Relationship Id="rId'+(i+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>'}).join('')+'<Relationship Id="rId'+(sheets.length+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'},
   {n:'xl/styles.xml',d:styles()}];
  sheets.forEach(function(s,i){files.push({n:'xl/worksheets/sheet'+(i+1)+'.xml',d:sheetXml(s)})});return zip(files)}
function download(bytes,name){var b=new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1500)}
window.tdXlsx={build:build,download:download};
})();
