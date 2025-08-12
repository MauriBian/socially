<template>  
  <div class="flex items-center justify-center">
    <div class="text-center">
      <h1 class="text-3xl font-bold text-gray-800 mb-6">Redirecting...</h1>
      <p class="text-lg text-gray-600 mb-6">Please wait a moment.</p>
    </div>
  </div>
</template>

<script>
import axios from 'axios';
import config from '../config';
export default {
  name: 'RedirectPage',
  async created() {
    const fragment = window.location.hash.substring(1); // Quita el '#'
    const params = new URLSearchParams(fragment);

    await axios.get(`${config.apiUrl}/accounts/google-callback/?access_token=${params.get('access_token')}&refresh_token=${params.get('refresh_token')}&expires_in=${params.get('expires_in')}&token_type=${params.get('token_type')}`)
  }
}
</script>