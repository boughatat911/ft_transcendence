disable_mlock = true
ui= true
api_addr = "https://vault:8200"

storage "file" {
	path= "/vault/file"
}

listener "tcp" {
	address= "0.0.0.0:8200"
	tls_cert_file = "/vault/tls/vault.crt"
	tls_key_file = "/vault/tls/vault.key"
}
