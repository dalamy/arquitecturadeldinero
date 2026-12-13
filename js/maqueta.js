// Maqueta isométrica. Las distancias y alturas se expresan en unidades del plano.
function crearMaqueta(canvas) {
    const c = canvas.getContext('2d');
    const tau = Math.PI * 2;
    const mint = '#a1f7d9', light = '#e1fff3', gold = '#ffd788', edge = '#6fbdaf';
    let time, phase, seed, center, tilt;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const clamp = v => Math.min(1, Math.max(0, v));
    const ease = v => 1 - (1 - clamp(v)) ** 3;
    const rise = (start, duration = .8) => ease((phase - start) / duration);
    const project = (x, y, z = 0) => [360 + x * tilt - y * (1.8 - tilt), center + .39 * (x + y) - z];

    function gradient(x, y, X, Y, ...colors) {
        const g = c.createLinearGradient(x, y, X, Y);
        colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
        return g;
    }

    function draw(fill, stroke, width = 1) {
        if (fill) { c.fillStyle = fill; c.fill(); }
        if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
    }

    function path(points, fill, stroke, width) {
        c.beginPath();
        for (const [x, y] of points) c.lineTo(x, y);
        if (fill) c.closePath();
        draw(fill, stroke, width);
    }

    function ellipse(x, y, rx, ry, fill, stroke, width, angle = 0) {
        c.beginPath();
        c.ellipse(x, y, rx, ry, angle, 0, tau);
        draw(fill, stroke, width);
    }

    function glow(x, y, r, color) {
        const g = c.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, color);
        g.addColorStop(1, color.slice(0, 7) + '00');
        ellipse(x, y, r, r, g);
    }

    function star(x, y, r, color = light) {
        glow(x, y, 3 * r, color + '45');
        path([[x-r,y],[x-r*.15,y-r*.15],[x,y-r*1.35],[x+r*.15,y-r*.15],
            [x+r,y],[x+r*.15,y+r*.15],[x,y+r*1.35],[x-r*.15,y+r*.15]], color);
    }

    function label(text, x, y, size, color = mint) {
        c.fillStyle = color;
        c.font = '600 ' + size + 'px Consolas, monospace';
        c.textAlign = 'center';
        c.fillText(text, x, y);
    }

    const plane = (points, ...style) => path(points.map(p => project(...p)), ...style);
    const line = (a, b, color, width) => plane([a, b], null, color, width);

    function block(x, y, z, w, d, h, colors, stroke = edge, width = .8) {
        const X = x+w, Y = y+d, Z = z+h;
        plane([[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]], colors[1], stroke, width);
        plane([[X,Y,z],[X,y,z],[X,y,Z],[X,Y,Z]], colors[2], stroke, width);
        plane([[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]], colors[0], stroke, width);
    }

    const slab = ['#38746f','#8fd7bb','#387976'];
    const navy = ['#285259','#153238','#102533'];
    const glass = ['#91ffe361','#5fd4bf4d','#2f9c994d'];

    function blueprint() {
        seed = 57;
        c.save();
        const grid = c.createRadialGradient(360, 320, 90, 360, 320, 347);
        grid.addColorStop(0, '#80e6d749');
        grid.addColorStop(1, '#80e6d700');
        for (let i = -360; i <= 360; i += 24) {
            line([i,-400],[i,400],grid,.7);
            line([-400,i],[400,i],grid,.7);
        }
        for (let i = 0; i < 130; i++) {
            const x = 58+random()*600, y = 48+random()*402;
            const r = random() * (1 + Math.sin(time*2 + i)*.55);
            if (i % 14 === 0) star(x,y,2+r*2, i%3 ? mint : gold);
            else ellipse(x, y, r, r, '#b7fadd99');
        }
        // Dos arcos de compás, con puntos de luz que marcan el tiempo.
        for (const [r, angle] of [[202, time*.14], [230, -time*.09]]) {
            c.setLineDash(r === 202 ? [] : [2,6]);
            c.beginPath();
            c.arc(360,271,r,3.04,6.42);
            draw(null, '#90ebce50', .8);
            c.setLineDash([]);
            const a = Math.PI * (1.5+.46*Math.sin(angle+r));
            const x = 360 + r*Math.cos(a), y = 271+r*Math.sin(a);
            glow(x,y,15,'#93ffd9aa');
            ellipse(x,y,3,3,light);
        }
        for (const [x,y] of [[-144,144],[144,-144],[144,144],[-144,-144]]) {
            const [u,v] = project(x,y);
            c.setLineDash([4,5]);
            line([x,y,-50],[x,y,217],'#91e3ce55',.8);
            c.setLineDash([]);
            path([[u-6,v],[u+6,v]],null,mint);
            path([[u,v-6],[u,v+6]],null,mint);
        }
        for (const side of [-1,1]) {
            c.save();
            c.translate(360+side*144,424);
            c.rotate(-side*.409);
            path([[-145,0],[145,0]],null,'#9bead594',.8);
            for (const x of [-140,140]) path([[x-4,5],[x+4,-5]],null,mint);
            label('12.00', 0, 13, 9, '#a0e1d4aa');
            c.restore();
        }
        c.restore();
    }

    function island() {
        block(-123,-123,-29,246,246,5,navy,'#479e99');
        block(-128,-128,-21,256,256,10,navy,'#4f948b');
        block(-129,-129,-12,258,258,2,[mint,mint,'#4cafa0'],mint);
        block(-132,-132,-10,264,264,10,['#225059','#235157','#112e3b'],mint);
        for (let i = -120; i <= 120; i+=24) {
            line([-132,i,0],[132,i,0],'#88e3d44a',.7);
            line([i,-132,0],[i,132,0],'#88e3d44a',.7);
        }
        for (let i = 0; i < 4; i++) {
            const s = (i*.25+time*.12)%1;
            star(...project(132,-128+s*256,-11), 4, mint);
        }
        for (let i = 0; i < 6; i++) {
            const [x,y] = project(116-i*43,132,-5);
            ellipse(x,y,1.4,1.4,light);
            glow(x,y,10,'#97f7ce87');
        }
    }

    function tree(x, y, height, z = 0) {
        const [u,v] = project(x,y,z);
        const h = height;
        ellipse(u,v,h*.29,h*.106,'#04171d88');
        const wind = Math.sin(time*1.6+x)*h*.012;
        path([[u-2,v],[u+wind,v-h*.81],[u+2,v]],'#e4c88f');
        for (let i=0; i<7; i++) {
            const a = u+wind + Math.sin(i*2.7)*h*.15;
            const b = v - h*(.43+i*.078);
            path([[u,v-h*(.2+i*.08)],[a,b]],null,'#8eaf85',1.5);
            const r = h*(.225-.012*i);
            const g = gradient(a-r,b-r,a+r*.6,b+r,'#a4f5bb','#3b9d82','#115153','#0c353d');
            ellipse(a,b,r,r*1.12,g,'#75d1a798',.55);
            for (let j=0;j<44;j++) {
                const angle = random()*tau, radius = Math.sqrt(random())*r;
                const f = a+radius*Math.cos(angle), k = b+radius*Math.sin(angle);
                const size = random()*r*.19;
                ellipse(f,k,size,size, k+f < b+a ? '#bbfac859' : '#13535066');
            }
        }
    }

    function villa(x, y, w, d, h) {
        // Planta baja, ventanales, listones y alero.
        const X = x+w, Y = y+d, H = h*rise(-.8,1.4);
        const warm = gradient(280,240,433,300,'#326665','#f8cf8b','#ffe5ac','#bf9255','#2e5a59');
        const windows = gradient(298,259,477,188,'#b8edd7','#407c7b','#163b49','#9fdec5');
        block(x-6,y-6,0,w+12,d+12,6,slab,mint);
        block(x,y,6,w,d,H,[navy[0],warm,windows]);
        for (let i=1; i<9; i++) {
            line([x+w*i/9,Y,6],[x+w*i/9,Y,6+H],'#13353a',3);
            line([X,y+d*i/9,6],[X,y+d*i/9,6+H],'#16313b',2.6);
        }
        block(x-2,Y,6,w*.27,3,H,navy);
        for (let i=0; i<11; i++) {
            const a = x+i*w*.024;
            line([a,Y+3,6],[a,Y+3,H+6],'#ccaa70',1.4);
        }
        line([x,Y+1,H+3],[X,Y+1,H+3],'#fff4cb',2);
        block(x-13,y-7,H+6,w+26,d+22,7,slab,light,1.2);
        block(x-10,y-6,H+13,w+20,d+17,1,navy);
        const z = H+14, a = x+w*.2, b = y+d*.76;
        const roof = z+H*rise(-.45,1.25);
        block(a,y,z,w*.8,d*.76,roof-z,[navy[0],windows,warm]);
        for (let i=0;i<=6;i++) {
            line([a+w*.8*i/6,b,z],[a+w*.8*i/6,b,roof],'#102e37',3);
            line([X,y+d*.76*i/6,z],[X,y+d*.76*i/6,roof],'#142f39',3);
        }
        for (let i=0;i<=12;i++) {
            const k = y+i*d*.024;
            line([X+1,k,z],[X+1,k,roof],'#7a5437',2.8);
            line([X+1,k,z],[X+1,k,roof],'#f6d399',.95);
        }
        // Reflejos en los paños de vidrio.
        for (let i=0; i<5; i++) {
            const l = a+8+i*22;
            plane([[l,b,z],[l+6,b,z],[l+24,b,roof],[l+18,b,roof]],'#d4fff32b');
        }
        block(a-9,y-10,roof,w*.8+22,d*.76+22,7,slab,light,1.4);
        block(a-4,y-5,roof+7,w*.8+12,d*.76+12,1,navy);
        block(a+6,y+4,roof+8,w*.8-9,d*.76-6,1,['#326365','#598d85','#1a393c']);
        // Baranda de vidrio, plantas y reflejos en los puntos de luz.
        block(x-9,y-5,z,w+18,d+15,17,['#00000000','#7befda27','#7befda25'],'#9aeddcc9');
        for (let i=0;i<7;i++) line([x+w*i/6,Y+10,z],[x+w*i/6,Y+10,z+17],edge);
        for (let i=0;i<4;i++) tree(x+2,y+16+i*d*.17,25,z);
        glow(...project(x+w*.64,Y,H*.6),52,'#ffcc7266');
        glow(...project(X,y+d*.51,z+H*.42),42,'#ffcc7266');
        star(...project(a-9,b+12,roof+7),4);
        for (let i=0;i<4;i++) block(x+w*.36,Y+6+i*6,0,w*.43,6,6-i*1.4,slab);
    }

    // Monedas con canto estriado y grabado.
    function coin(x, y, r, face = .43) {
        const b = r*face, h = r*.21;
        const rim = gradient(x-r,y,x+r,y,'#985126','#ffd281','#c17835','#ffdc88','#96562c');
        ellipse(x,y+h,r,b,rim,gold,.8);
        c.fillStyle = rim;
        c.fillRect(x-r,y,2*r,h);
        for (let i=-1.5; i<1.55; i+=.15) {
            const u = x+r*Math.sin(i), v = y+b*Math.cos(i);
            path([[u,v],[u,v+h]],null,'#87421d99',.9);
        }
        ellipse(x,y,r,b,gradient(x-r,y-b,x+r,y+b,'#fff5be','#efaf50','#ffeaa5'),'#fff0b6',1.1);
        ellipse(x,y,r*.82,b*.82,null,'#b87431',1);
        c.save();
        c.translate(x,y);
        c.scale(1,face);
        label('$',0,r*.42,r*1.29,'#ad652d');
        c.restore();
    }

    function stack(x,y,r,n,delay = 0,z = 0) {
        const [u,v] = project(x,y,z);
        ellipse(u,v,r*1.32,r*.58,'#04141b88');
        for (let i=0;i<n;i++) {
            const progress = rise(delay + i*.065,.52);
            if (!progress) break;
            c.save();
            c.globalAlpha *= progress;
            coin(u,v-r*(.2+i*.235)-80*(1-progress),r);
            c.restore();
        }
        if (rise(delay + n*.065) === 1) star(u+r*.8,v-r*(.38+n*.235),3+Math.sin(time*3+x)*2,gold);
    }

    function home() {
        tree(-111,-60,123);
        tree(-95,-99,92);
        tree(53,-107,106);
        tree(85,-104,74);
        villa(-85,-75,157,120,66);
        tree(-108,36,105);
        tree(-105,75,65);
        tree(103,-53,62);
        for (let i=0; i<8; i++) tree(-87+i*6,64,21+random()*9);
        block(-51,89,0,109,32,3,slab);
        block(-49,91,3,105,28,1,['#268d97',edge,mint],mint);
        for (let i=0;i<26;i++) {
            const x = random()*89-47, y = random()*26+92;
            line([x,y,4],[x+5+Math.sin(time*3+i)*4,y,4],'#abf8eea6',.85);
        }
        stack(83,26,29,9,-.42);
        const fly = (phase+.95)%3.5;
        if (fly < 1.75) transfer([495,166], project(83,26,65),fly/1.75,28);
        else transfer([240,197],project(-58,107,34),(fly-1.75)/1.75,25);
        stack(108,75,26,6,.24);
        stack(72,99,22,3,.7);
        stack(-58,107,23,5,.1);
        stack(-90,102,18,2,.6);
    }
    function token(x,y,r,icon) {
        glow(x,y,r*1.9,'#62e0bb59');
        ellipse(x,y,r,r,'#11343e',mint,1.4);
        ellipse(x,y,r*.87,r*.87,null,'#639e98',.8);
        c.save();
        c.translate(x,y);
        c.scale(r/22,r/22);
        c.translate(-12,-12);
        c.strokeStyle = mint;
        c.lineWidth = 1.55;
        c.stroke(new Path2D(icon));
        c.restore();
    }

    const shield = 'M12 2L4 5V11Q4 18 12 22Q20 18 20 11V5Z M8 12L11 15L16 9';
    const house = 'M3 10L12 3L21 10M5 9V21H19V9M9 21V13H15V21';
    const flag = 'M5 22V3Q8 1 12 3T20 3V13Q17 15 12 13T5 13';
    const wallet = 'M20 7H5Q1 6 5 3H18V7M3 5V19Q3 21 5 21H20V7M20 11H14V17H20M16 14H17';

    // Una moneda recorre una parábola y se incorpora a la pila de destino.
    function transfer(a,b,t,r) {
        if (t<=0 || t>=1) return;
        const at = p => [a[0]+(b[0]-a[0])*p, a[1]+(b[1]-a[1])*p-340*p*(1-p)];
        const points = [];
        for (let i=0; i<=40; i++) points.push(at(i/40));
        c.setLineDash([3,6]);
        path(points,null,'#ffdd92a1');
        c.setLineDash([]);
        const [x,y] = at(t);
        glow(x,y,r*2.4,'#ffcc6199');
        coin(x,y,r*(.6+.4*Math.sin(t*Math.PI)),.45+.48*Math.sin(Math.PI*t));
        star(x-r*.6,y-r*.75,4,gold);
    }

    function flows() {
        const start = project(-74,-74,84);
        block(-109,-109,0,70,70,56,navy);
        block(-111,-111,56,74,74,6,slab,mint);
        stack(-74,-74,27,6,-.3,62);
        tree(-105,-27,89);
        tree(-39,-105,76);
        const ends = [[-76,75],[72,72],[75,-76]];
        ends.forEach(([x,y],i) => {
            const end = project(x,y,7);
            const route = [project(-39,-39,27), project(-30,-30,7), project(-8,-8,7), end];
            path(route,null,'#11323a',16);
            path(route,null,edge,12);
            path(route,null,'#184649',10);
            c.setLineDash([4,8]);
            c.lineDashOffset = -phase*48;
            path(route,null,light,2);
            c.setLineDash([]);
            block(x-32,y-32,0,64,64,8,slab);
            stack(x,y,25,[5,9,7][i],.3+i*.15,8);
            transfer(start,project(x,y,55),(phase*.48+i/3)%1,20);
        });
        token(start[0],start[1]-75+Math.sin(time*2)*4,35,wallet);
    }

    function funds() {
        for (const [i,icon] of [shield,house,flag].entries()) {
            const k = (i-1)*76;
            const x = k+(i===1?35:-24), y = -k+(i===1?35:-24);
            const h = (i===1?141:104)*rise(-.5+i*.16);
            block(x-36,y-36,0,72,72,9,navy,mint);
            stack(x,y,34,[8,13,6][i],i*.25,10);
            block(x-35,y-35,9,70,70,h,glass,mint);
            block(x-37,y-37,h+9,74,74,7,slab,mint);
            block(x-15,y-3,h+16,30,6,1,navy);
            const [u,v] = project(x,y,h+16);
            token(u,v+60,24,icon);
            const p = (phase*.52+i/3)%1;
            c.save();
            c.globalAlpha *= Math.sin(Math.PI*p);
            coin(u,v-109+105*p*p,23,.91);
            c.restore();
        }
    }

    function trend(points, color) {
        const p = rise(.04,3.8)*(points.length-1);
        const k = Math.min(points.length-2,Math.floor(p));
        const tip = points[k].map((coord,i) => coord+(points[k+1][i]-coord)*(p-k));
        path([...points.slice(0,k+1),tip],null,color,2.6);
        for (let i=0; i<=k; i++) ellipse(...points[i],4,4,'#15333a',color,2);
        const [x,y] = tip;
        star(x,y,7+2*Math.sin(4*time),color);
    }

    function prices() {
        const points = [];
        for (const [i,h] of [50,97,81,155,191].entries()) {
            const x = i*42-100, y = -x-25, z = h*rise(i*.18-.4,1.25);
            block(x-17,y-17,0,34,34,z,['#86e8ca',gradient(0,110,0,335,'#7ce5bd','#418f82','#286265'),'#20565b'],mint);
            points.push(project(x,y,z+27));
        }
        trend(points,gold);
        const [u,v] = project(63,63,90);
        // Canasta, con asas y etiqueta.
        stack(42,80,29,9,.6);
        stack(81,40,26,12,.4);
        for (let i=0;i<=4;i++) {
            const a = i*15;
            const w = 49+i*4;
            plane([[63-w,63+w,a],[63+w,63+w,a],[63+w,63-w,a]],null,mint,3);
            if (i===4) block(-2,-2,a,130,130,6,glass,light);
        }
        for (let i=-4;i<=4;i++) {
            line([63+12*i,112,0],[63+16*i,128,60],edge,2);
            line([112,63+12*i,0],[128,63+16*i,60],edge,2);
        }
        path([[u-74,v+34],[u-45,v-19],[u+45,v-19],[u+74,v+34]],null,light,5);
        ellipse(u,v+96,23,23,'#17363d',gold);
        label('%',u,v+104,25,gold);
    }

    function balance() {
        block(-64,-64,0,128,128,12,navy);
        block(-48,-48,12,96,96,6,slab);
        block(-10,-10,18,20,20,171,slab,mint);
        const swing = 31*Math.sin(phase*2.65)*Math.exp(-.48*phase);
        const pivot = center-188;
        path([[223,pivot+swing],[497,pivot-swing]],null,edge,10);
        path([[223,pivot+swing-3],[497,pivot-swing-3]],null,light,2);
        token(360,pivot,28,'M4 7H20L16 3M20 17H4L8 21');
        for (const side of [-1,1]) {
            const x = 360+side*137, y = pivot-swing*side;
            const n = side<0 ? 3 : 8;
            ellipse(x,y,6,6,gold);
            ellipse(x,y+151,61,23,'#256061',mint,2);
            ellipse(x,y+145,61,23,'#183b44',mint);
            for (let i=0; i<n; i++) coin(x,y+136-i*8,36);
            path([[x-60,y+146],[x,y],[x+60,y+146]],null,gold,1.4);
            label(side<0?'ANTES':'HOY',x,y-24,15,light);
        }
        tree(81,104,61);
        tree(103,80,48);
    }

    function housing() {
        for (const sign of [-1,1]) {
            const x = sign*69, y = -x;
            tree(x-45,y-47,94);
            const h = 76*rise(sign*.22);
            block(x-52,y-52,0,104,104,6,slab);
            block(x-42,y-43,6,84,86,h,['#28535b','#89cbb4','#377975'],mint);
            const z = h+6;
            plane([[x-42,y+43,z],[x,y+43,z+46],[x+42,y+43,z]],'#a1dcc0',light);
            for (const s of [-1,1]) {
                plane([[x,y-50,z+50],[x+s*50,y-50,z-4],[x+s*50,y+50,z-4],[x,y+50,z+50]],navy[1],mint,2);
                for (let i=1;i<8;i++) line([x,y-50+i*12,z+50],[x+s*50,y-50+i*12,z-4],edge,.75);
            }
            block(x-24,y+43,6,32,2,h*.7,navy);
            for (let i=0;i<3;i++) block(x+42,y-32+i*23,21,2,15,h*.55,[gold,gold,'#ffe2a1']);
            glow(...project(x+42,y,z*.5),51,'#ffc16055');
            const [u,v] = project(x,y,z+82);
            label(sign<0?'COMPRAR':'ALQUILAR',u,v+3*Math.sin(time*2+sign),15,light);
        }
        tree(93,-15,66);
        tree(-19,98,75);
        stack(42,87,22,7,.38);
        stack(85,46,22,4,.55);
        stack(106,82,19,2,.7);
    }

    function investment() {
        const points = [];
        for (let i=0;i<5;i++) {
            const x = i*43-86, n = [3,5,9,16,26][i];
            stack(x,-x,34,n,i*.19-.44);
            points.push(project(x,-x,n*8+44));
        }
        trend(points,mint);
        tree(90,70,99*rise(.35,1.6));
        tree(71,99,63*rise(.65,1.6));
        for (let i=0;i<5;i++) tree(-34+i*15,103,25+random()*20);
    }

    function coast() {
        const y = center-137, p = clamp(phase/6);
        const rim = gradient(270,y,450,y,'#9ef6d385','#c0ffe92b','#29656724','#95f5d65c');
        for (const side of [-1,1]) {
            for (const x of [269,451]) {
                path([[x,y],[x,y+side*110]],null,edge,7);
                path([[x-2,y],[x-2,y+side*110]],null,light,1.5);
            }
            c.beginPath();
            c.moveTo(282,y+side*108);
            c.bezierCurveTo(282,y+side*23,352,y+side*26,352,y);
            c.lineTo(368,y);
            c.bezierCurveTo(368,y+side*26,438,y+side*23,438,y+side*108);
            draw(rim,mint,1.8);
            ellipse(360,y+side*111+10,112,36,navy[1],mint,1.5);
            ellipse(360,y+side*111,112,36,navy[0],mint,1.5);
        }
        const r = 50*Math.sqrt(1-p);
        path([[360-r,y-r*1.54],[360,y+1],[360+r,y-r*1.54]],gold);
        ellipse(360,y-r*1.54,r,.24*r,'#fff2b9');
        const h = Math.sqrt(p)*56;
        path([[360-h,y+92],[360,y+92-h*.8],[360+h,y+92]],gold);
        ellipse(360,y+92,h,h*.26,gold);
        for (let i=0;i<28;i++) {
            const t = (i/28+phase*1.7)%1;
            ellipse(358+random()*4,y+t*t*(92-h*.8),1.4,1.5,gold);
        }
        stack(99,56,29,7,.2);
        stack(63,103,25,4,.45);
        tree(-100,73,97);
        tree(-74,108,58);
    }

    function retirement() {
        const y = 164-37*rise(0,4);
        glow(360,y,160,'#ffb56170');
        ellipse(360,y,58,58,gradient(360,y-58,360,y+58,'#ffefae','#f29f68'));
        for (let i=0;i<3;i++) {
            const a = 191+i*40+phase*13, b = 141-i*15, d = Math.sin(time*4+i)*5;
            path([[a-11,b-d],[a,b+4],[a+11,b-d]],null,light,1.5);
        }
        tree(-110,-63,118);
        tree(-95,-92,83);
        villa(-78,-91,152,112,58);
        tree(98,-85,154);
        tree(84,-44,93);
        tree(-97,32,91);
        block(-126,60,0,252,66,2,['#28868b',edge,mint],mint);
        for (let i=0;i<90;i++) {
            const x = random()*225-123, y = random()*62+62;
            line([x,y,3],[x+12+Math.sin(time*3+i)*10,y,3],i%4 ? '#c0fff999' : gold);
        }
        for (let i=0;i<9;i++) block(45,57+i*6,3,45,6,4,['#bd9665','#926339','#ba864e'],'#f2d292');
        stack(101,19,23,5,0);
    }
    const scenes = [home, flows, funds, prices, balance, housing, investment, coast, retirement];
    return function render(scene, seconds, elapsed) {
        phase = seconds;
        time = elapsed;
        seed = 22;
        tilt = .9+.026*Math.sin(time*.65);
        center = 343 + 3*Math.sin(time*1.45);
        const scale = canvas.width/720;
        c.setTransform(scale,0,0,scale,0,0);
        c.clearRect(0,0,720,540);
        c.lineJoin = 'round';
        c.lineCap = 'round';
        blueprint();
        glow(360,300,239,'#4fd5bb38');
        island();
        c.save();
        const entrance = scene === 0 ? 1 : rise(0,.55);
        const exit = rise(5.58,.42);
        c.globalAlpha = Math.max(.01, entrance-exit);
        c.translate(360,center+29*(1-entrance)-60*exit);
        c.scale(.88+entrance*.12+exit*.15,.88+entrance*.12+exit*.15);
        c.translate(-360,-center);
        scenes[scene]();
        c.restore();
    };
}
