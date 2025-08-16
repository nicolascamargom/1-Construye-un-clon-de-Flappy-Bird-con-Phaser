const config = {
  type: Phaser.AUTO,
  width: 400,
  height: 600,
  physics: {
    default: "arcade",
    arcade: {
      gravity: { y: 800 }, // gravedad hacia abajo
      debug: false,
    },
  },
  scene: {
    preload: preload,
    create: create,
    update: update,
  },
};

let bird;
let pipes;
let cursors;
let gameOver = false;

const game = new Phaser.Game(config);

function preload() {
  this.load.image("background", "assets/background.png");
  this.load.image("road", "assets/road.png");
  this.load.image("column", "assets/column.png");
  this.load.image("bird", "assets/bird.png");
}

function create() {
  // Fondo
  this.add.image(200, 300, "background");

  // Suelo (no colisiona, es solo decoración)
  this.add.tileSprite(200, 580, 400, 40, "road");

  // Grupo de columnas
  pipes = this.physics.add.group();

  // Crear el pájaro
  bird = this.physics.add.sprite(100, 300, "bird").setScale(0.5);
  bird.setCollideWorldBounds(true);

  // Input
  this.input.on("pointerdown", jump, this);
  this.input.keyboard.on("keydown-SPACE", jump, this);

  // Temporizador para generar tubos cada 1.5 segundos
  this.time.addEvent({
    delay: 1500,
    callback: addPipes,
    callbackScope: this,
    loop: true,
  });

  // Colisiones entre el pájaro y los tubos
  this.physics.add.collider(bird, pipes, hitPipe, null, this);
}

function update() {
  if (gameOver) return;

  // Si el pájaro toca el suelo → game over
  if (bird.y >= 580) {
    hitPipe();
  }
}

function jump() {
  if (!gameOver) {
    bird.setVelocityY(-300); // impulso hacia arriba
  }
}

function addPipes() {
  const gap = 150; // espacio entre los tubos
  const topPipeY = Phaser.Math.Between(-200, 0);

  // Tubo superior
  const topPipe = pipes.create(400, topPipeY, "column");
  topPipe.setOrigin(0, 0);
  topPipe.body.allowGravity = false;
  topPipe.setVelocityX(-200);

  // Tubo inferior
  const bottomPipe = pipes.create(400, topPipeY + gap + 400, "column");
  bottomPipe.setOrigin(0, 0);
  bottomPipe.body.allowGravity = false;
  bottomPipe.setVelocityX(-200);

  // Eliminar tubos que salgan de la pantalla
  pipes.children.iterate(function (pipe) {
    if (pipe.x < -50) {
      pipe.destroy();
    }
  });
}

function hitPipe() {
  gameOver = true;
  this.physics.pause();
  bird.setTint(0xff0000); // pájaro rojo al perder
}
