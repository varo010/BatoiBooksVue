<template>
  <nav class="app-menu">
    <div class="menu-container">
      <h1 class="logo">BatoiBooks</h1>
      
      <ul class="menu-links">
        <li><router-link to="/">Ver Libros</router-link></li>
        <li><router-link to="/add">Añadir Libro</router-link></li>
        <li><router-link to="/cart">Ver carrito</router-link></li>
        <li><router-link to="/about">Acerca de</router-link></li>
      </ul>
    </div>
  </nav>
</template>

<script setup>
</script>

<style scoped>
.app-menu {
  background: white;
  color: #333;
  padding: 1rem 0;
  border-bottom: 2px solid #ddd;
}

.menu-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1rem;
}

.logo {
  margin: 0 0 0.5rem 0;
  font-size: 1.3rem;
  font-weight: bold;
  color: #333;
}

.menu-links {
  list-style: disc;
  display: block;
  margin: 0;
  padding-left: 1.5rem;
}

.menu-links li {
  margin: 0.25rem 0;
}

.menu-links a {
  color: #0066cc;
  text-decoration: underline;
  font-weight: normal;
  font-size: 0.95rem;
}

.menu-links a:hover {
  color: #004499;
}

@media (max-width: 768px) {
  .menu-container {
    padding: 0 1rem;
  }
}
</style>
