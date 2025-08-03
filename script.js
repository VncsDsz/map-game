class TreasureMapGame {
    constructor() {
        this.questions = [
            {
                id: 1,
                text: "Diante de um belo banquete, qual seria o termo que os companheiros pronunciam ao provar algo verdadeiramente sublime?",
                answer: "Apetitoso",
                mapPiece: "piece1",
                image: "mapa.png"
            },
            {
                id: 2,
                text: "Qual é o ritual simples e puro que repetimos sempre, como se o tempo parasse só para nós?",
                answer: "Dormir",
                mapPiece: "piece2",
                image: "mapa2.png"
            },
            {
                id: 3,
                text: "Revele, por extenso, o tempo sagrado que nossa união permanece selada sob os olhos do destino?",
                answer: "Três anos",
                mapPiece: "piece3",
                image: "mapa1.png"
            },
            {
                id: 4,
                text: "Neste ciclo celestial, é reverenciado um grande guardião do zodíaco chinês — o mesmo que deu origem a uma constelação de imensurável poder. Decifre qual criatura habita tanto os céus quanto os antigos mitos",
                answer: "Serpentário",
                mapPiece: "piece4",
                image: "mapa3.png"
            }
        ];
        
        this.gameState = this.loadGameState();
        this.currentQuestion = null;
        this.init();
    }

    init() {
        this.bindEvents();
        this.updateUI();
        this.checkGameCompletion();
    }

    bindEvents() {
        // Event listeners para as grades de perguntas
        document.querySelectorAll('.question-grid').forEach(grid => {
            grid.addEventListener('click', (e) => {
                const questionId = parseInt(grid.dataset.question);
                this.openQuestion(questionId);
            });
        });

        // Event listener para fechar modal
        document.querySelector('.close-btn').addEventListener('click', () => {
            this.closeModal();
        });

        // Event listener para enviar resposta
        document.getElementById('submit-answer').addEventListener('click', () => {
            this.submitAnswer();
        });

        // Event listener para Enter no input
        document.getElementById('answer-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.submitAnswer();
            }
        });

        // Event listener para fechar modal clicando fora
        document.getElementById('question-modal').addEventListener('click', (e) => {
            if (e.target.id === 'question-modal') {
                this.closeModal();
            }
        });
    }

    openQuestion(questionId) {
        // Não permite abrir perguntas já respondidas
        if (this.gameState.answeredQuestions.includes(questionId)) {
            return;
        }

        const question = this.questions.find(q => q.id === questionId);
        if (!question) return;

        this.currentQuestion = question;
        
        // Atualizar conteúdo do modal
        document.getElementById('question-title').textContent = `${questionId}° Enigma`;
        document.getElementById('question-text').textContent = question.text;
        document.getElementById('answer-input').value = '';
        
        // Atualizar imagem se existir
        const modalImage = document.getElementById('modal-image');
        if (question.image) {
            modalImage.src = question.image;
            modalImage.style.display = 'block';
        } else {
            modalImage.style.display = 'none';
        }
        
        // Mostrar modal
        document.getElementById('question-modal').classList.add('active');
        document.getElementById('answer-input').focus();
    }

    closeModal() {
        document.getElementById('question-modal').classList.remove('active');
        this.currentQuestion = null;
    }

    submitAnswer() {
        const userAnswer = document.getElementById('answer-input').value.trim();
        
        if (!userAnswer) {
            this.showFeedback('Por favor, digite uma resposta.', 'error');
            return;
        }

        if (!this.currentQuestion) return;

        // Normalizar respostas para comparação (remover acentos e converter para minúsculas)
        const normalizeText = (text) => {
            return text.toLowerCase()
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '')
                .trim();
        };

        const normalizedUserAnswer = normalizeText(userAnswer);
        const normalizedCorrectAnswer = normalizeText(this.currentQuestion.answer);

        if (normalizedUserAnswer === normalizedCorrectAnswer) {
            // Resposta correta
            this.gameState.answeredQuestions.push(this.currentQuestion.id);
            this.saveGameState();
            this.showFeedback('Correto', 'success');
            
            setTimeout(() => {
                this.closeModal();
                this.updateUI();
                this.checkGameCompletion();
            }, 1500);
        } else {
            // Resposta incorreta
            this.showFeedback('Completamente errada, sera que vai conseguir?', 'error');
            document.getElementById('answer-input').value = '';
            document.getElementById('answer-input').focus();
        }
    }

    showFeedback(message, type) {
        // Remove feedback anterior se existir
        const existingFeedback = document.querySelector('.feedback');
        if (existingFeedback) {
            existingFeedback.remove();
        }

        const feedback = document.createElement('div');
        feedback.className = `feedback ${type}`;
        feedback.textContent = message;
        feedback.style.cssText = `
            position: absolute;
            top: 10px;
            left: 50%;
            transform: translateX(-50%);
            padding: 10px 20px;
            border-radius: 20px;
            font-weight: 600;
            z-index: 1001;
            animation: feedbackSlide 0.3s ease;
            ${type === 'success' ? 'background: #27AE60; color: white;' : 'background: #E74C3C; color: white;'}
        `;

        document.body.appendChild(feedback);

        // Remove feedback após 3 segundos
        setTimeout(() => {
            if (feedback.parentNode) {
                feedback.remove();
            }
        }, 3000);
    }

    updateUI() {
        // Atualizar estado visual das grades
        document.querySelectorAll('.question-grid').forEach(grid => {
            const questionId = parseInt(grid.dataset.question);
            const isAnswered = this.gameState.answeredQuestions.includes(questionId);
            
            if (isAnswered) {
                grid.classList.add('unlocked');
                grid.querySelector('.lock-icon').textContent = '✓';
                grid.querySelector('.open-btn').textContent = 'Completo';
                grid.style.cursor = 'default';
            }
        });

        // Atualizar progresso do mapa
        this.updateMapProgress();
    }

    updateMapProgress() {
        const progress = this.gameState.answeredQuestions.length;
        const mapBackground = document.querySelector('.modal-map-background');
        
        // Atualizar fundo do modal baseado no progresso
        if (progress > 0) {
            mapBackground.style.backgroundImage = this.getMapProgressImage(progress);
        }
    }

    getMapProgressImage(progress) {
        // SVG progressivo do mapa baseado no número de perguntas respondidas
        const mapSVGs = {
            1: `url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'><defs><linearGradient id='water' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' style='stop-color:%234ECDC4'/><stop offset='100%' style='stop-color:%2344A08D'/></linearGradient></defs><rect width='400' height='300' fill='url(%23water)'/><ellipse cx='100' cy='100' rx='40' ry='30' fill='%2327AE60'/><circle cx='90' cy='90' r='5' fill='%23F39C12'/></svg>")`,
            2: `url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'><defs><linearGradient id='water' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' style='stop-color:%234ECDC4'/><stop offset='100%' style='stop-color:%2344A08D'/></linearGradient></defs><rect width='400' height='300' fill='url(%23water)'/><ellipse cx='100' cy='100' rx='40' ry='30' fill='%2327AE60'/><ellipse cx='300' cy='120' rx='35' ry='25' fill='%2327AE60'/><circle cx='90' cy='90' r='5' fill='%23F39C12'/><circle cx='290' cy='110' r='4' fill='%23F39C12'/></svg>")`,
            3: `url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'><defs><linearGradient id='water' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' style='stop-color:%234ECDC4'/><stop offset='100%' style='stop-color:%2344A08D'/></linearGradient></defs><rect width='400' height='300' fill='url(%23water)'/><ellipse cx='100' cy='100' rx='40' ry='30' fill='%2327AE60'/><ellipse cx='300' cy='120' rx='35' ry='25' fill='%2327AE60'/><ellipse cx='200' cy='200' rx='50' ry='35' fill='%2327AE60'/><circle cx='90' cy='90' r='5' fill='%23F39C12'/><circle cx='290' cy='110' r='4' fill='%23F39C12'/><circle cx='190' cy='190' r='6' fill='%23F39C12'/><polygon points='180,170 190,150 200,170' fill='%238B4513'/></svg>")`,
            4: `url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'><defs><linearGradient id='water' x1='0%' y1='0%' x2='100%' y2='100%'><stop offset='0%' style='stop-color:%234ECDC4'/><stop offset='100%' style='stop-color:%2344A08D'/></linearGradient></defs><rect width='400' height='300' fill='url(%23water)'/><ellipse cx='200' cy='150' rx='120' ry='80' fill='%2327AE60'/><circle cx='180' cy='130' r='8' fill='%23F39C12'/><circle cx='220' cy='140' r='6' fill='%23F39C12'/><circle cx='200' cy='170' r='10' fill='%23F39C12'/><polygon points='150,100 160,80 170,100' fill='%238B4513'/><polygon points='250,120 260,100 270,120' fill='%238B4513'/><polygon points='320,80 340,60 360,80 340,100' fill='%23654321'/><rect x='335' y='55' width='10' height='50' fill='%238B4513'/></svg>")`
        };
        
        return mapSVGs[progress] || mapSVGs[4];
    }

    checkGameCompletion() {
        if (this.gameState.answeredQuestions.length === this.questions.length) {
            // Todas as perguntas foram respondidas
            setTimeout(() => {
                this.showCompletionScreen();
            }, 500);
        }
    }

    showCompletionScreen() {
        document.getElementById('main-screen').classList.remove('active');
        document.getElementById('congratulations-screen').classList.add('active');
    }

    loadGameState() {
        const saved = sessionStorage.getItem('treasureMapGameState');
        if (saved) {
            return JSON.parse(saved);
        }
        return {
            answeredQuestions: []
        };
    }

    saveGameState() {
        sessionStorage.setItem('treasureMapGameState', JSON.stringify(this.gameState));
    }

    // Método para resetar o jogo (útil para testes)
    resetGame() {
        this.gameState = { answeredQuestions: [] };
        this.saveGameState();
        document.getElementById('congratulations-screen').classList.remove('active');
        document.getElementById('main-screen').classList.add('active');
        this.updateUI();
    }
}

// Adicionar estilos CSS para feedback via JavaScript
const feedbackStyles = document.createElement('style');
feedbackStyles.textContent = `
    @keyframes feedbackSlide {
        from {
            opacity: 0;
            transform: translateX(-50%) translateY(-20px);
        }
        to {
            opacity: 1;
            transform: translateX(-50%) translateY(0);
        }
    }
`;
document.head.appendChild(feedbackStyles);

// Inicializar o jogo quando a página carregar
document.addEventListener('DOMContentLoaded', () => {
    window.treasureMapGame = new TreasureMapGame();
});

// Adicionar método global para resetar (útil para desenvolvimento)
window.resetTreasureMapGame = () => {
    if (window.treasureMapGame) {
        window.treasureMapGame.resetGame();
    }
};

