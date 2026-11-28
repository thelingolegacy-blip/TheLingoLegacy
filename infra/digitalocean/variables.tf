variable "project_name" {
  description = "Short, lowercase resource prefix for the isolated LINGO pilot."
  type        = string
  default     = "lingo-legacy-pilot"
}

variable "region" {
  description = "DigitalOcean region for the pilot."
  type        = string
  default     = "nyc3"
}

variable "droplet_size" {
  description = "Basic Droplet size. Default is 2 vCPU / 4 GiB RAM."
  type        = string
  default     = "s-2vcpu-4gb"
}

variable "admin_cidr" {
  description = "Single trusted administrator IPv4 CIDR allowed to SSH, e.g. 198.51.100.10/32."
  type        = string

  validation {
    condition     = can(cidrhost(var.admin_cidr, 0)) && can(regex("/32$", var.admin_cidr))
    error_message = "admin_cidr must be one IPv4 /32 address."
  }
}

variable "ssh_public_key" {
  description = "Public SSH key for the lingoops account. Never supply a private key."
  type        = string
  sensitive   = true

  validation {
    condition     = can(regex("^(ssh-ed25519|ssh-rsa|ecdsa-sha2-nistp256) ", var.ssh_public_key))
    error_message = "Provide a valid OpenSSH public key."
  }
}

variable "enable_managed_postgres" {
  description = "Create an additional billable managed PostgreSQL cluster. Requires separate cost approval."
  type        = bool
  default     = false
}

variable "enable_spaces" {
  description = "Create an additional billable Spaces bucket. Requires separate cost approval."
  type        = bool
  default     = false
}

variable "spaces_bucket_name" {
  description = "Globally unique bucket name; required only when enable_spaces is true."
  type        = string
  default     = ""
}

variable "tags" {
  description = "Resource tags for inventory and cost attribution."
  type        = list(string)
  default     = ["lingo-legacy", "pilot", "non-production"]
}
