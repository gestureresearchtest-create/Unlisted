import bcrypt from 'bcryptjs';

const hash = '$2a$12$lqmXuQiDSc1SqzmtPNDAGuQa8jP6GeaSJinIZgLwNXjNf4j2rWvyO';
const password = 'password123';

bcrypt.compare(password, hash).then(res => console.log('Matches:', res));
