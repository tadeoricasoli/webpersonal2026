/*
	Multiverse by HTML5 UP
	html5up.net | @ajlkn
	Free for personal and commercial use under the CCA 3.0 license (html5up.net/license)
*/

(function($) {

	var	$window = $(window),
		$body = $('body'),
		$wrapper = $('#wrapper');

	// Breakpoints.
	breakpoints({
		xlarge:  [ '1281px',  '1680px' ],
		large:   [ '981px',   '1280px' ],
		medium:  [ '737px',   '980px'  ],
		small:   [ '481px',   '736px'  ],
		xsmall:  [ null,      '480px'  ]
	});

	// Hack: Enable IE workarounds.
	if (browser.name == 'ie')
		$body.addClass('ie');

	// Touch?
	if (browser.mobile)
		$body.addClass('touch');

	// Transitions supported?
	if (browser.canUse('transition')) {

		// Play initial animations on page load.
		// La animación de entrada arranca enseguida (a los 0,25 s de tener la estructura lista),
		// sin esperar a que terminen de bajar todas las imágenes
		var introDone = false;
		function startIntro() {
			if (introDone) return;
			introDone = true;
			window.setTimeout(function() {
				$body.removeClass('is-preload');
			}, 50);
		}
		$window.on('load', startIntro);
		// La estructura y las vistas previas difuminadas ya están: no hace falta esperar a que baje todo
		$(function() { window.setTimeout(startIntro, 250); });

		// Prevent transitions/animations on resize.
		var resizeTimeout;

		$window.on('resize', function() {

			window.clearTimeout(resizeTimeout);

			$body.addClass('is-resizing');

			resizeTimeout = window.setTimeout(function() {
				$body.removeClass('is-resizing');
			}, 100);

		});

	}

	// Scroll back to top.
	$window.scrollTop(0);


	// ===== Pantallas táctiles: si un toque no genera "click" (pasa en algunos celulares/tablets, sobre todo
	// en el primer toque después de cargar), se dispara el click igual. Si el click real llega, no se duplica.
	(function() {
		if (!('ontouchstart' in window)) return;
		var SEL = '.thumb > a.image, #header nav a, #header .nav-toggle, .panel > .closer, .pt-pop';
		var start = null, pending = null, pendingEl = null, lastSynth = 0, synthEl = null;
		document.addEventListener('touchstart', function(e) {
			if (e.touches.length !== 1) { start = null; return; }
			var el = e.target.closest && e.target.closest(SEL);
			start = el ? { el: el, x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() } : null;
		}, { passive: true, capture: true });
		document.addEventListener('touchmove', function(e) {
			if (start && Math.hypot(e.touches[0].clientX - start.x, e.touches[0].clientY - start.y) > 10) start = null;
		}, { passive: true, capture: true });
		document.addEventListener('touchcancel', function() { start = null; }, { passive: true, capture: true });
		document.addEventListener('touchend', function() {
			if (!start) return;
			var s = start; start = null;
			if (Date.now() - s.t > 700) return;
			clearTimeout(pending);
			pendingEl = s.el;
			pending = setTimeout(function() {
				pending = null;
				var el = pendingEl; pendingEl = null;
				if (!el || !document.contains(el)) return;
				lastSynth = Date.now(); synthEl = el;
				el.click();
			}, 450);
		}, { passive: true, capture: true });
		document.addEventListener('click', function(e) {
			if (pending && pendingEl && (pendingEl === e.target || pendingEl.contains(e.target))) {
				// Llegó el click real: cancelar el de respaldo
				clearTimeout(pending); pending = null; pendingEl = null; return;
			}
			if (e.isTrusted && synthEl && Date.now() - lastSynth < 800 && (synthEl === e.target || synthEl.contains(e.target))) {
				// Click real que llegó tarde, después del de respaldo: ignorarlo para no abrir/cerrar dos veces
				e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
			}
		}, true);
	})();

	// Menú ☰ en celular
	(function() {
		var $nav = $('#header nav'), $btn = $nav.find('.nav-toggle');
		function setOpen(v) { $nav.toggleClass('open', v); $btn.attr('aria-expanded', v ? 'true' : 'false'); }
		$btn.on('click', function(e) { e.preventDefault(); e.stopPropagation(); setOpen(!$nav.hasClass('open')); });
		$nav.find('ul a').on('click', function() { setOpen(false); });
		$(document).on('click touchstart', function(e) { if (!$(e.target).closest('#header nav').length) setOpen(false); });
	})();

	// Panels.
	var $panels = $('.panel');

	$panels.each(function() {

		var $this = $(this),
			$toggles = $('[href="#' + $this.attr('id') + '"]'),
			$closer = $('<div class="closer" />').appendTo($this);

		// Closer.
		$closer
			.on('click', function(event) {
				$this.trigger('---hide');
			});

		// Events.
		$this
			.on('click', function(event) {
				event.stopPropagation();
			})
			.on('---toggle', function() {

				if ($this.hasClass('active'))
					$this.triggerHandler('---hide');
				else
					$this.triggerHandler('---show');

			})
			.on('---show', function() {

				// Hide other content.
				if ($body.hasClass('content-active'))
					$panels.trigger('---hide');

				// Activate content, toggles.
				$this.addClass('active');
				$toggles.addClass('active');

				// Activate body.
				$body.addClass('content-active');

			})
			.on('---hide', function() {

				// Deactivate content, toggles.
				$this.removeClass('active');
				$toggles.removeClass('active');

				// Deactivate body.
				$body.removeClass('content-active');

			});

		// Toggles.
		$toggles
			.removeAttr('href')
			.css('cursor', 'pointer')
			.on('click', function(event) {

				event.preventDefault();
				event.stopPropagation();

				$this.trigger('---toggle');

			});

	});

	// Global events.
	$body
		.on('click', function(event) {

			if ($body.hasClass('content-active')) {

				event.preventDefault();
				event.stopPropagation();

				$panels.trigger('---hide');

			}

		});

	$window
		.on('keyup', function(event) {

			if (event.keyCode == 27
			&&	$body.hasClass('content-active')) {

				event.preventDefault();
				event.stopPropagation();

				$panels.trigger('---hide');

			}

		});

	// Header.
	var $header = $('#header');

	// Links.
	$header.find('a').each(function() {

		var $this = $(this),
			href = $this.attr('href');

		// Internal link? Skip.
		if (!href
		||	href.charAt(0) == '#')
			return;

		// Redirect on click.
		$this
			.removeAttr('href')
			.css('cursor', 'pointer')
			.on('click', function(event) {

				event.preventDefault();
				event.stopPropagation();

				window.location.href = href;

			});

	});

	// Footer.
	var $footer = $('#footer');

	// Copyright.
	// This basically just moves the copyright line to the end of the *last* sibling of its current parent
	// when the "medium" breakpoint activates, and moves it back when it deactivates.
	$footer.find('.copyright').each(function() {

		var $this = $(this),
			$parent = $this.parent(),
			$lastParent = $parent.parent().children().last();

		breakpoints.on('<=medium', function() {
			$this.appendTo($lastParent);
		});

		breakpoints.on('>medium', function() {
			$this.appendTo($parent);
		});

	});

	// Main.
	var $main = $('#main');

	// Thumbs.
	$main.children('.thumb').each(function() {

		var	$this = $(this),
			$image = $this.find('.image'), $image_img = $image.children('img'),
			x;

		// No image? Bail.
		if ($image.length == 0)
			return;

		// Image.
		// This sets the background of the "image" <span> to the image pointed to by its child
		// <img> (which is then hidden). Gives us way more flexibility.

		// Set background (si el navegador lo permite, se pone recién cuando la miniatura se acerca a la pantalla; ver más abajo)
		if (!('IntersectionObserver' in window))
			$image.css('background-image', 'url(' + $image_img.attr('src') + ')');

		// Set background position.
		if (x = $image_img.data('position'))
			$image.css('background-position', x);

		// Hide original img.
		$image_img.hide();

	});

	// En el celular, la foto ampliada se pide más liviana (1800 px en lugar de 2560): carga bastante más rápido
	if (window.matchMedia('(max-width: 736px)').matches)
		$('.thumb > a.image').each(function() {
			this.setAttribute('href', this.getAttribute('href').replace('c_limit,w_2560', 'c_limit,w_1800'));
		});

	// Lista de fotos ampliadas (se guarda antes de iniciar Poptrox, que quita los href de los enlaces)
	var ptHrefs = $('.thumb > a.image').map(function() {
		return new URL(this.getAttribute('href'), location.href).href;
	}).get();

	// Poptrox.
	$main.poptrox({
		baseZIndex: 20000,
		caption: function($a) {

			var s = '';

			$a.nextAll().each(function() {
				s += this.outerHTML;
			});

			return s;

		},
		fadeSpeed: 300,
		onPopupClose: function() { $body.removeClass('modal-active'); },
		onPopupOpen: function() { $body.addClass('modal-active'); },
		overlayOpacity: 0,
		popupCloserText: '',
		popupHeight: 150,
		popupLoaderText: '',
		popupSpeed: 300,
		popupWidth: 150,
		selector: '.thumb > a.image',
		usePopupCaption: true,
		usePopupCloser: true,
		usePopupDefaultStyling: false,
		usePopupForceClose: true,
		usePopupLoader: true,
		usePopupNav: true,
		windowMargin: (window.matchMedia('(max-width: 736px)').matches ? 0 : 50)
	});

	// ===== Foto ampliada: deslizar, cerrar hacia abajo, zoom con dos dedos (vuelve al soltar), contador y precarga =====
	// Izquierda = siguiente, derecha = anterior (después de la última viene la primera), abajo = cerrar.
	(function() {
		var popup = document.querySelector('.poptrox-popup');
		if (!popup) return;

		// Lista de fotos ampliadas, para el contador y la precarga
		var hrefs = ptHrefs;
		var total = hrefs.length, current = -1, preloaded = {};

		// Empezar a descargar la foto ampliada apenas el dedo toca la miniatura (o el mouse pasa por encima)
		$('.thumb > a.image').each(function(i) {
			this.addEventListener('touchstart', function() { preload(i); }, { passive: true });
			if (window.matchMedia('(hover: hover)').matches) this.addEventListener('mouseenter', function() { preload(i); });
		});

		// Red de seguridad: si al tocar una miniatura la foto no se abre (pasaba a veces en el primer toque
		// en iPhone), se vuelve a intentar sola, sin que haya que tocar de nuevo.
		$('.thumb > a.image').each(function() {
			var a = this;
			a.addEventListener('click', function() {
				if (a.dataset.retry === '1') { a.dataset.retry = ''; return; }
				setTimeout(function() {
					if (!document.body.classList.contains('modal-active') && !document.body.classList.contains('content-active')) {
						a.dataset.retry = '1';
						$(a).trigger('click');
						a.dataset.retry = '';
					}
				}, 500);
			});
		});

		// Si la foto ya terminó de descargarse pero la galería no se enteró, avisarle
		setInterval(function() {
			if (!document.body.classList.contains('modal-active') || !popup.classList.contains('loading')) return;
			var img = popup.querySelector('.pic img');
			if (img && img.getAttribute('src') && img.complete && img.naturalWidth > 0) {
				if (!img.dataset.stuck) { img.dataset.stuck = String(Date.now()); return; }
				if (Date.now() - Number(img.dataset.stuck) > 400) { delete img.dataset.stuck; $(img).trigger('load'); }
			} else if (img) delete img.dataset.stuck;
		}, 200);

		var counter = document.createElement('div');
		counter.className = 'pt-counter';
		popup.appendChild(counter);

		function preload(i) {
			var u = hrefs[(i + total) % total];
			if (!u || preloaded[u]) return;
			preloaded[u] = new Image();
			preloaded[u].src = u;
		}

		// Cuando carga una foto: actualizar contador, reiniciar zoom y precargar la anterior y la siguiente
		popup.addEventListener('load', function(e) {
			if (e.target.tagName !== 'IMG') return;
			var i = hrefs.indexOf(e.target.src);
			if (i < 0) return;
			current = i;
			counter.textContent = (i + 1) + ' / ' + total;
			resetZoom(false);
			preload(i + 1); preload(i - 1);
		}, true);

		// --- estado de los gestos ---
		var mode = null;            // 'swipe' | 'pan' | 'pinch'
		var startX = 0, startY = 0, dx = 0, dy = 0, horizontal = null, suppressClick = false;
		var scale = 1, tx = 0, ty = 0;                       // zoom actual
		var pinch = null, pan = null;

		function parts() { return { img: popup.querySelector('.pic img'), cap: popup.querySelector('.caption') }; }
		function apply(img, anim) {
			if (!img) return;
			img.style.transition = anim ? 'transform 0.25s ease-out' : 'none';
			img.style.transform = (scale === 1 && tx === 0 && ty === 0) ? '' : 'translate(' + tx + 'px,' + ty + 'px) scale(' + scale + ')';
		}
		function resetZoom(anim) {
			scale = 1; tx = 0; ty = 0;
			var p = parts();
			apply(p.img, anim);
			if (p.cap) p.cap.style.opacity = '';
			counter.style.opacity = '';
			popup.style.opacity = ''; popup.style.transition = '';
		}
		function dist(t) { return Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY); }
		function mid(t) { return { x: (t[0].clientX + t[1].clientX) / 2, y: (t[0].clientY + t[1].clientY) / 2 }; }
		function clampPan(img) {
			if (!img) return;
			var w = img.offsetWidth, h = img.offsetHeight;
			var mx = Math.max(0, (w * scale - window.innerWidth) / 2 + w * 0.1);
			var my = Math.max(0, (h * scale - window.innerHeight) / 2 + h * 0.1);
			tx = Math.max(-mx, Math.min(mx, tx));
			ty = Math.max(-my, Math.min(my, ty));
		}

		popup.addEventListener('touchstart', function(e) {
			var p = parts();
			if (e.touches.length === 2) {
				// Zoom con dos dedos
				mode = 'pinch';
				var m = mid(e.touches), r = p.img ? p.img.getBoundingClientRect() : null;
				pinch = { d0: dist(e.touches), s0: scale, tx0: tx, ty0: ty, m0: m,
					cx: r ? r.left + r.width / 2 - tx : window.innerWidth / 2,
					cy: r ? r.top + r.height / 2 - ty : window.innerHeight / 2 };
				if (p.img) p.img.style.transition = 'none';
				return;
			}
			if (e.touches.length !== 1) return;
			startX = e.touches[0].clientX; startY = e.touches[0].clientY;
			dx = 0; dy = 0; horizontal = null;
			if (mode === 'ignore') return;
			mode = 'swipe';
			if (p.img) p.img.style.transition = 'none';
		}, { passive: true });

		popup.addEventListener('touchmove', function(e) {
			var p = parts();
			if (mode === 'pinch' && e.touches.length === 2) {
				e.preventDefault();
				var s = Math.max(1, Math.min(4, pinch.s0 * dist(e.touches) / pinch.d0));
				var m = mid(e.touches);
				// mantener bajo los dedos el mismo punto de la foto
				var px = (pinch.m0.x - pinch.cx - pinch.tx0) / pinch.s0;
				var py = (pinch.m0.y - pinch.cy - pinch.ty0) / pinch.s0;
				scale = s;
				tx = m.x - pinch.cx - px * s;
				ty = m.y - pinch.cy - py * s;
				apply(p.img, false);
				if (p.cap) p.cap.style.opacity = '0';
				counter.style.opacity = '0';
				return;
			}
			if (e.touches.length !== 1) return;
			dx = e.touches[0].clientX - startX;
			dy = e.touches[0].clientY - startY;
			if (mode === 'pan') {
				e.preventDefault();
				tx = pan.tx0 + dx; ty = pan.ty0 + dy;
				clampPan(p.img);
				apply(p.img, false);
				return;
			}
			if (mode !== 'swipe') return;
			if (horizontal === null && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) horizontal = Math.abs(dx) > Math.abs(dy);
			if (horizontal === null) return;
			if (horizontal) {
				e.preventDefault();
				if (p.img) p.img.style.transform = 'translateX(' + dx + 'px)';
				if (p.cap) p.cap.style.opacity = String(1 - Math.min(Math.abs(dx) / 200, 1));
			} else if (dy > 0) {
				// Deslizar hacia abajo: la foto baja, se achica un poco y se desvanece
				e.preventDefault();
				var k = Math.min(dy / 400, 1);
				if (p.img) p.img.style.transform = 'translateY(' + dy + 'px) scale(' + (1 - 0.15 * k) + ')';
				if (p.cap) p.cap.style.opacity = String(1 - Math.min(dy / 150, 1));
				counter.style.opacity = String(1 - Math.min(dy / 150, 1));
				popup.style.opacity = String(1 - 0.5 * k);
			}
		}, { passive: false });

		function end(e) {
			var p = parts();
			if (mode === 'pinch') {
				// Al soltar los dedos, la foto vuelve sola a su tamaño normal (como en Instagram)
				suppressClick = true;
				setTimeout(function() { suppressClick = false; }, 400);
				resetZoom(true);
				// esperar a que se levanten todos los dedos antes de aceptar otro gesto
				mode = (e.touches && e.touches.length) ? 'ignore' : null;
				return;
			}
			if (mode === 'ignore') { if (!e.touches || !e.touches.length) mode = null; return; }
			if (mode === 'pan') {
				if (Math.abs(dx) > 5 || Math.abs(dy) > 5) suppressClick = true;
				mode = null;
				return;
			}
			if (mode !== 'swipe') return;
			mode = null;
			if (horizontal && Math.abs(dx) > 50) {
				suppressClick = true;
				if (p.img) {
					p.img.style.transition = 'transform 0.18s ease-out';
					p.img.style.transform = 'translateX(' + (dx < 0 ? -1 : 1) * window.innerWidth + 'px)';
				}
				setTimeout(function() {
					resetZoom(false);
					$(popup).trigger(dx < 0 ? 'poptrox_next' : 'poptrox_previous');
				}, 170);
			} else if (horizontal === false && dy > 90) {
				// Cerrar la foto
				suppressClick = true;
				if (p.img) {
					p.img.style.transition = 'transform 0.2s ease-out';
					p.img.style.transform = 'translateY(' + window.innerHeight + 'px) scale(0.8)';
				}
				popup.style.transition = 'opacity 0.2s ease-out';
				popup.style.opacity = '0';
				setTimeout(function() {
					$(popup).trigger('poptrox_close');
					setTimeout(function() { resetZoom(false); }, 350);
				}, 190);
			} else {
				if (p.img) { p.img.style.transition = 'transform 0.2s ease-out'; p.img.style.transform = ''; }
				if (p.cap) p.cap.style.opacity = '';
				counter.style.opacity = '';
				popup.style.transition = 'opacity 0.2s ease-out'; popup.style.opacity = '';
			}
		}
		popup.addEventListener('touchend', end);
		popup.addEventListener('touchcancel', end);

		// Tocar la foto la cierra, salvo justo después de deslizar o mientras está ampliada con zoom
		popup.addEventListener('click', function(e) {
			// mientras la foto está cargando, un toque no la cierra (antes parecía que "no cargaba")
			if (suppressClick || scale > 1.01 || popup.classList.contains('loading')) {
				e.stopPropagation(); e.preventDefault();
				suppressClick = false;
			}
		}, true);
	})();

	// ===== Miniaturas: vista previa difuminada mientras carga la foto =====
	$main.children('.thumb').each(function() {
		var thumb = this, a = thumb.querySelector('a.image'), img = a && a.querySelector('img');
		if (!img) return;
		var src = img.getAttribute('src');
		if (src.indexOf('/f_auto,q_auto,c_fill,w_800/') < 0) return;
		var blur = src.replace('/f_auto,q_auto,c_fill,w_800/', '/f_auto,q_auto,w_40,e_blur:400/');
		thumb.style.backgroundImage = 'url(' + blur + ')';
		thumb.classList.add('lqip');
		a.classList.add('lqip-loading');
		thumb._ptLoad = function() {
			a.style.backgroundImage = 'url(' + src + ')';
			var full = new Image();
			full.onload = full.onerror = function() { a.classList.remove('lqip-loading'); };
			full.src = src;
			if (full.complete) a.classList.remove('lqip-loading');
		};
		if (!('IntersectionObserver' in window)) thumb._ptLoad();
	});

	// ===== Miniaturas: se descargan a medida que bajás (las visibles + las que están por aparecer) =====
	if ('IntersectionObserver' in window) {
		var thumbIO = new IntersectionObserver(function(entries) {
			entries.forEach(function(en) {
				if (!en.isIntersecting) return;
				var th = en.target, a = th.querySelector('a.image'), img = a && a.querySelector('img');
				thumbIO.unobserve(th);
				if (th._ptLoad) th._ptLoad();
				else if (a && img) a.style.backgroundImage = 'url(' + img.getAttribute('src') + ')';
			});
		}, { rootMargin: '600px 0px' });
		$main.children('.thumb').each(function() { thumbIO.observe(this); });
	}



	// hCaptcha (Web3Forms): se descarga apenas hay intención de escribir (pasar el mouse por Contact,
	// tocarlo, abrir el menú ☰ o el panel), no a todos los visitantes. Con la página ya cargada se
	// "precalienta" la conexión con sus servidores, que no descarga nada ni envía datos.
	(function() {
		var loaded = false, box = document.querySelector('#contact-form .h-captcha');
		function preconnect(href) {
			var l = document.createElement('link'); l.rel = 'preconnect'; l.href = href; l.crossOrigin = '';
			document.head.appendChild(l);
		}
		function load() {
			if (loaded) return;
			loaded = true;
			preconnect('https://hcaptcha.com'); preconnect('https://newassets.hcaptcha.com');
			var sc = document.createElement('script');
			sc.src = 'https://web3forms.com/client/script.js';
			sc.async = true; sc.defer = true;
			document.body.appendChild(sc);
		}
		if (box) box.classList.add('captcha-loading');
		// Sacar el "cargando" cuando aparece el cuadro real
		if (box && 'MutationObserver' in window) {
			new MutationObserver(function(m, obs) {
				if (box.querySelector('iframe')) { box.classList.remove('captcha-loading'); obs.disconnect(); }
			}).observe(box, { childList: true, subtree: true });
		}
		$('#footer').on('---show', load);
		var $contact = $('#header nav a').filter(function() { return /^\s*Contact/i.test($(this).text()); });
		$contact.on('mouseenter focus', load);
		if ($contact[0]) $contact[0].addEventListener('touchstart', load, { passive: true });
		$('#header .nav-toggle').on('click', load);
		$(window).on('load', function() {
			setTimeout(function() {
				preconnect('https://web3forms.com'); preconnect('https://js.hcaptcha.com');
			}, 1500);
		});
	})();

	// Panel Map (Leaflet se carga recién la primera vez que se abre)
	(function() {
		// Lugares de la galería. photo = número de foto en la galería, empezando de 0.
		// group = fotos muy cercanas: de lejos se muestran como un solo punto, al acercarse se separan.
		var places = [
			{ name: 'GLACIAR PERITO MORENO', place: 'Santa Cruz', lat: -50.496, lng: -73.137, photo: 0 },
			{ name: 'SARMIENTO DE JUNÍN', place: 'Estadio Eva Perón, Junín', lat: -34.5854, lng: -60.9293, photo: 1 },
			{ name: 'CRYING LIGHTNING', place: 'Mitre y French, Campana', lat: -34.16281, lng: -58.96552, photo: 2, group: 'CAMPANA' },
			{ name: 'MENDOZA', place: 'Cañón del Atuel, San Rafael', lat: -35.0067, lng: -68.6522, photo: 3 },
			{ name: '116 VISA OPEN', place: 'Nordelta Golf Club, Tigre', lat: -34.4119, lng: -58.6426, photo: 4 },
			{ name: 'ENTRE RÍOS', place: 'Entre Ríos', lat: -33.77997, lng: -58.87171, photo: 5 },
			{ name: 'PITU', place: 'Playa Luna Roja, Chapadmalal', lat: -38.173987, lng: -57.640394, photo: 6 },
			{ name: 'UPSIDE DOWN', place: 'Villa Epecuén', lat: -37.1308, lng: -62.8075, photo: 7 },
			{ name: 'YUNGAS', place: 'Jujuy', lat: -23.70, lng: -64.85, photo: 8 },
			{ name: 'TC', place: 'Autódromo de Concepción del Uruguay', lat: -32.4551, lng: -58.3140, photo: 9 },
			{ name: 'FIRE BIRDS', place: 'Campana', lat: -34.162965, lng: -58.966326, photo: 10, group: 'CAMPANA' },
			{ name: 'RECORDING', place: 'Paso 325, Campana', lat: -34.16305, lng: -58.95364, photo: 11, group: 'CAMPANA' },
			{ name: 'JUJUY', place: 'Purmamarca, Jujuy', lat: -23.745, lng: -65.498, photo: 12 },
			{ name: 'B&W', place: 'Estación de trenes, Campana', lat: -34.1568, lng: -58.9585, photo: 13, group: 'CAMPANA' },
			{ name: 'SUNSHINE', place: 'Playa de Reta', lat: -38.902376, lng: -60.337623, photo: 14 }
		];
		var CARTO_KEY = 'cb1_5azb_1_96d0d2b2a535a109a73f7879';
		var $panel = $('#places'), el = document.getElementById('places-map'), map = null, loading = false;
		if (!el) return;

		function thumbOf(i) {
			var img = $('.thumb').eq(i).find('img').attr('src') || '';
			return img.replace('c_fill,w_800', 'c_fill,w_400,h_280,g_auto');
		}
		function openPhoto(i) {
			$panel.trigger('---hide');
			setTimeout(function() { $('.thumb').eq(i).find('a.image').trigger('click'); }, 550);
		}
		function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
		function popHtml(p) {
			return '<a class="pt-pop" data-i="' + p.photo + '"><img src="' + thumbOf(p.photo) + '" alt="" loading="lazy" /><strong>' + esc(p.name) + '</strong><span>' + esc(p.place) + '</span></a>';
		}
		function build() {
			map = L.map(el, { zoomControl: true, attributionControl: true, scrollWheelZoom: true, worldCopyJump: false, minZoom: 3 });
			var ATTR_OSM = '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';
			var carto = L.tileLayer('https://basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}.png?key=' + CARTO_KEY, {
				maxZoom: 18,
				attribution: ATTR_OSM + ' &copy; <a href="https://carto.com/attributions" target="_blank" rel="noopener">CARTO</a>'
			}).addTo(map);
			// Plan B: si CARTO no responde, se usa el mapa de OpenStreetMap oscurecido para que combine
			var tileErrors = 0, switched = false;
			carto.on('tileerror', function() {
				if (switched || ++tileErrors < 4) return;
				switched = true;
				map.removeLayer(carto);
				L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
					maxZoom: 18, className: 'pt-osm-dark', attribution: ATTR_OSM
				}).addTo(map);
			});
			var icon = L.divIcon({ className: 'pt-pin', iconSize: [24, 24] });
			var iconGroup = function(n) { return L.divIcon({ className: 'pt-pin pt-pin-group', html: '<b>' + n + '</b>', iconSize: [24, 24] }); };
			var near = L.layerGroup(), far = L.layerGroup(), groups = {}, bounds = [];
			places.forEach(function(p) {
				var m = L.marker([p.lat, p.lng], { icon: icon, title: p.name }).bindPopup(popHtml(p), { closeButton: true, autoPanPadding: [20, 20] });
				if (p.group) { m.addTo(near); (groups[p.group] = groups[p.group] || []).push(p); }
				else m.addTo(map);
				bounds.push([p.lat, p.lng]);
			});
			// Un punto por grupo (de lejos): la tarjeta muestra todas sus fotos
			Object.keys(groups).forEach(function(g) {
				var ps = groups[g], lat = 0, lng = 0;
				ps.forEach(function(p) { lat += p.lat; lng += p.lng; });
				var html = '<div class="pt-group"><div class="pt-group-title">' + esc(g) + ' · ' + ps.length + ' photos</div><div class="pt-group-grid">' +
					ps.map(function(p) { return '<a class="pt-pop pt-mini" data-i="' + p.photo + '"><img src="' + thumbOf(p.photo) + '" alt="" loading="lazy" /><strong>' + esc(p.name) + '</strong></a>'; }).join('') +
					'</div></div>';
				L.marker([lat / ps.length, lng / ps.length], { icon: iconGroup(ps.length), title: g }).addTo(far)
					.bindPopup(html, { closeButton: true, autoPanPadding: [20, 20], className: 'pt-popup-group' });
			});
			function sync() {
				var close = map.getZoom() >= 13;
				if (close) { map.removeLayer(far); near.addTo(map); } else { map.removeLayer(near); far.addTo(map); }
			}
			map.on('zoomend', sync);
			map.fitBounds(bounds, { padding: [40, 40] });
			sync();
			$(el).on('click', '.pt-pop', function(e) { e.preventDefault(); openPhoto(+this.getAttribute('data-i')); });
		}
		var libState = 0, libWaiters = []; // 0 = sin pedir, 1 = descargando, 2 = lista, -1 = error
		function preconnect(href) {
			var l = document.createElement('link'); l.rel = 'preconnect'; l.href = href; l.crossOrigin = '';
			document.head.appendChild(l);
		}
		// Fuentes de la librería del mapa: si la primera falla o tarda demasiado, se prueba la siguiente
		var LIB_SOURCES = [
			'https://unpkg.com/leaflet@1.9.4/dist/',
			'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/'
		];
		function finish(ok) { var w = libWaiters; libWaiters = []; w.forEach(function(f) { f(ok); }); }
		function tryLib(i) {
			if (i >= LIB_SOURCES.length) { libState = 0; finish(false); return; }
			var base = LIB_SOURCES[i], done = false;
			var css = document.createElement('link');
			css.rel = 'stylesheet'; css.href = base + 'leaflet.css';
			document.head.appendChild(css);
			var js = document.createElement('script');
			js.src = base + 'leaflet.js';
			var timer = setTimeout(function() { if (done) return; done = true; js.remove(); css.remove(); tryLib(i + 1); }, 6000);
			js.onload = function() { if (done) return; done = true; clearTimeout(timer); libState = 2; finish(true); };
			js.onerror = function() { if (done) return; done = true; clearTimeout(timer); js.remove(); css.remove(); tryLib(i + 1); };
			document.head.appendChild(js);
		}
		function loadLib(cb) {
			if (cb) libWaiters.push(cb);
			if (libState === 2) { finish(true); return; }
			if (libState === 1) return;
			libState = 1;
			preconnect('https://basemaps.cartocdn.com');
			tryLib(0);
		}
		function show() {
			if (map) { map.invalidateSize(); setTimeout(function() { map.invalidateSize(); }, 550); return; }
			el.innerHTML = '';
			loadLib(function(ok) {
				if (map) return;
				if (!ok) { el.innerHTML = '<div class="map-msg">The map could not be loaded. Please try again in a moment.</div>'; return; }
				build();
				// Reajustar cuando termina la animación del panel
				setTimeout(function() { map.invalidateSize(); }, 550);
			});
		}
		$panel.on('---show', show);

		// Adelantarse: empezar a descargar el mapa apenas hay intención de abrirlo
		var $mapToggle = $('#header nav a').filter(function() { return /^\s*Map/i.test($(this).text()); });
		$mapToggle.on('mouseenter focus', function() { loadLib(); });
		if ($mapToggle[0]) $mapToggle[0].addEventListener('touchstart', function() { loadLib(); }, { passive: true });
		$('#header .nav-toggle').on('click', function() { loadLib(); });
		// Con la página ya cargada y quieta, bajar la librería del mapa en segundo plano
		$(window).on('load', function() {
			var go = function() { loadLib(); };
			setTimeout(function() {
				if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 4000 }); else go();
			}, 2500);
		});
	})();

	// Desactivar clic en imágenes cuando está abierto el panel #footer (formulario de contacto)
	var $images = $('.thumb > a.image');

	$panels.on('---show', function() {
		console.log('Footer abierto - desactivando clic en imágenes');
		$images.each(function() {
			var $this = $(this);
			$this.data('href', $this.attr('href'));  // Guardar href
			$this.removeAttr('href');                 // Remover href para desactivar poptrox
		});
	});

	$panels.on('---hide', function() {
		if ($panels.filter('.active').not(this).length) return;
		console.log('Footer cerrado - activando clic en imágenes');
		$images.each(function() {
			var $this = $(this);
			var href = $this.data('href');
			if (href) $this.attr('href', href);      // Restaurar href
		});
	});

	var $body = $('body');
var $images = $('.thumb > a.image');

$images.on('click', function(e) {
  if ($('.panel.active').length && $body.hasClass('content-active')) {
    e.preventDefault();
    e.stopImmediatePropagation();
    console.log('Clic bloqueado en imagen porque el panel contacto está abierto');
    return false;
  }
});


})(jQuery);
