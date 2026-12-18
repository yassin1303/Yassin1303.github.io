(function () {
	'use strict';

	var canvas = document.querySelector('[data-cannon-game]');
	if (!canvas) {
		return;
	}

	var context = canvas.getContext('2d');
	var scoreOutput = document.querySelector('[data-game-score]');
	var statusOutput = document.querySelector('[data-game-status]');
	var width = canvas.width;
	var height = canvas.height;
	var groundY = height - 48;
	var cannon = { x: width / 2, y: groundY - 5, speed: 6 };
	var targets = [];
	var shots = [];
	var score = 0;
	var won = false;
	var keys = { left: false, right: false };
	var lastFrame = 0;

	function makeTarget() {
		var radius = 22;
		return {
			x: radius + Math.random() * (width - radius * 2),
			y: 80 + Math.random() * 210,
			radius: radius,
			speed: (Math.random() < 0.5 ? -1 : 1) * (2 + Math.random() * 1.5)
		};
	}

	function resetGame() {
		score = 0;
		won = false;
		shots = [];
		cannon.x = width / 2;
		targets = [makeTarget(), makeTarget(), makeTarget()];
		if (scoreOutput) {
			scoreOutput.textContent = String(score);
		}
		if (statusOutput) {
			statusOutput.textContent = 'Game on! Move with the arrow keys and press Space to shoot.';
		}
	}

	function shoot() {
		if (won) {
			return;
		}
		shots.push({ x: cannon.x, y: cannon.y - 36, radius: 7 });
	}

	function setKey(key, isDown) {
		if (key === 'ArrowLeft' || key.toLowerCase() === 'a') {
			keys.left = isDown;
		} else if (key === 'ArrowRight' || key.toLowerCase() === 'd') {
			keys.right = isDown;
		}
	}

	window.addEventListener('keydown', function (event) {
		if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.code === 'Space') {
			event.preventDefault();
		}
		setKey(event.key, true);
		if (event.code === 'Space' && !event.repeat) {
			shoot();
		}
		if (event.key.toLowerCase() === 'r') {
			resetGame();
		}
	});

	window.addEventListener('keyup', function (event) {
		setKey(event.key, false);
	});

	window.addEventListener('blur', function () {
		keys.left = false;
		keys.right = false;
	});

	Array.prototype.forEach.call(document.querySelectorAll('[data-game-control]'), function (button) {
		var control = button.getAttribute('data-game-control');
		if (control === 'fire') {
			button.addEventListener('click', shoot);
			return;
		}
		button.addEventListener('pointerdown', function (event) {
			event.preventDefault();
			keys[control] = true;
			button.setPointerCapture(event.pointerId);
		});
		['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (name) {
			button.addEventListener(name, function () {
				keys[control] = false;
			});
		});
	});

	canvas.addEventListener('click', function () {
		canvas.focus();
	});

	function drawBackground() {
		var sky = context.createLinearGradient(0, 0, 0, height);
		sky.addColorStop(0, '#78b9e8');
		sky.addColorStop(1, '#d6eff7');
		context.fillStyle = sky;
		context.fillRect(0, 0, width, height);

		context.fillStyle = 'rgba(255, 255, 255, 0.55)';
		[[150, 100], [585, 145], [390, 58]].forEach(function (cloud) {
			context.beginPath();
			context.arc(cloud[0], cloud[1], 24, 0, Math.PI * 2);
			context.arc(cloud[0] + 25, cloud[1] - 8, 30, 0, Math.PI * 2);
			context.arc(cloud[0] + 54, cloud[1], 22, 0, Math.PI * 2);
			context.fill();
		});

		context.fillStyle = '#80bd78';
		context.beginPath();
		context.moveTo(0, groundY);
		context.quadraticCurveTo(width * 0.25, groundY - 45, width * 0.52, groundY);
		context.quadraticCurveTo(width * 0.78, groundY + 28, width, groundY - 12);
		context.lineTo(width, height);
		context.lineTo(0, height);
		context.closePath();
		context.fill();
		context.fillStyle = '#578e59';
		context.fillRect(0, groundY + 24, width, height - groundY);
	}

	function drawTarget(target) {
		context.save();
		context.fillStyle = 'rgba(65, 47, 53, 0.2)';
		context.beginPath();
		context.ellipse(target.x + 5, target.y + target.radius + 7, target.radius * 0.85, 6, 0, 0, Math.PI * 2);
		context.fill();
		context.fillStyle = '#ed5b58';
		context.strokeStyle = '#fff';
		context.lineWidth = 5;
		context.beginPath();
		context.arc(target.x, target.y, target.radius, 0, Math.PI * 2);
		context.fill();
		context.stroke();
		context.fillStyle = 'rgba(150, 34, 41, 0.28)';
		context.beginPath();
		context.arc(target.x, target.y + 3, target.radius * 0.55, 0, Math.PI);
		context.fill();
		context.restore();
	}

	function drawCannon() {
		context.save();
		context.translate(cannon.x, cannon.y);
		context.fillStyle = '#263d52';
		context.strokeStyle = '#f1c879';
		context.lineWidth = 5;
		context.beginPath();
		context.roundRect(-27, -19, 54, 29, 8);
		context.fill();
		context.stroke();
		context.beginPath();
		context.roundRect(-10, -53, 20, 43, 7);
		context.fill();
		context.stroke();
		context.fillStyle = '#f1c879';
		context.beginPath();
		context.arc(0, 0, 9, 0, Math.PI * 2);
		context.fill();
		context.restore();
	}

	function draw() {
		drawBackground();
		context.fillStyle = 'rgba(15, 41, 57, 0.78)';
		context.beginPath();
		context.roundRect(18, 18, 154, 42, 9);
		context.fill();
		context.fillStyle = '#fff';
		context.font = 'bold 20px Arial, sans-serif';
		context.fillText('SCORE  ' + String(score).padStart(2, '0'), 32, 46);

		targets.forEach(drawTarget);
		context.fillStyle = '#283b4b';
		shots.forEach(function (shot) {
			context.beginPath();
			context.arc(shot.x, shot.y, shot.radius, 0, Math.PI * 2);
			context.fill();
			context.strokeStyle = '#fff2bd';
			context.lineWidth = 2;
			context.stroke();
		});
		drawCannon();

		if (won) {
			context.fillStyle = 'rgba(9, 22, 38, 0.72)';
			context.fillRect(0, 0, width, height);
			context.fillStyle = '#fff';
			context.textAlign = 'center';
			context.font = 'bold 48px Arial, sans-serif';
			context.fillText('YOU WIN!', width / 2, height / 2 - 10);
			context.font = '22px Arial, sans-serif';
			context.fillText('Press R to play again', width / 2, height / 2 + 34);
			context.textAlign = 'left';
		}
	}

	function update(delta) {
		if (won) {
			return;
		}

		if (keys.left) {
			cannon.x -= cannon.speed * delta;
		}
		if (keys.right) {
			cannon.x += cannon.speed * delta;
		}
		cannon.x = Math.max(30, Math.min(width - 30, cannon.x));

		targets.forEach(function (target) {
			target.x += target.speed * delta;
			if (target.x < target.radius || target.x > width - target.radius) {
				target.speed *= -1;
				target.x = Math.max(target.radius, Math.min(width - target.radius, target.x));
			}
		});

		shots.forEach(function (shot) {
			shot.y -= 10 * delta;
		});

		for (var shotIndex = shots.length - 1; shotIndex >= 0; shotIndex--) {
			var shot = shots[shotIndex];
			var hitIndex = targets.findIndex(function (target) {
				var dx = target.x - shot.x;
				var dy = target.y - shot.y;
				var distance = target.radius + shot.radius;
				return dx * dx + dy * dy <= distance * distance;
			});
			if (hitIndex !== -1) {
				shots.splice(shotIndex, 1);
				targets[hitIndex] = makeTarget();
				score += 10;
				if (scoreOutput) {
					scoreOutput.textContent = String(score);
				}
				if (score >= 100) {
					won = true;
					if (statusOutput) {
						statusOutput.textContent = 'You win! Press R to play again.';
					}
				}
			} else if (shot.y + shot.radius < 0) {
				shots.splice(shotIndex, 1);
			}
		}
	}

	function frame(timestamp) {
		var delta = lastFrame ? Math.min((timestamp - lastFrame) / (1000 / 60), 2) : 1;
		lastFrame = timestamp;
		update(delta);
		draw();
		window.requestAnimationFrame(frame);
	}

	if (typeof context.roundRect !== 'function') {
		context.roundRect = function (x, y, w, h, radius) {
			var r = Math.min(radius, w / 2, h / 2);
			context.beginPath();
			context.moveTo(x + r, y);
			context.arcTo(x + w, y, x + w, y + h, r);
			context.arcTo(x + w, y + h, x, y + h, r);
			context.arcTo(x, y + h, x, y, r);
			context.arcTo(x, y, x + w, y, r);
			context.closePath();
			return context;
		};
	}

	resetGame();
	window.requestAnimationFrame(frame);
}());
