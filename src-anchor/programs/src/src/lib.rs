use anchor_lang::prelude::*;

declare_id!("9Q6Cjj1ZfeJmf7Ec17Yq8NU3fNronYoVmvkrcGR1NtmD");

#[program]
pub mod legal_assist {
    use super::*;

    pub fn create_request(
        ctx: Context<CreateRequest>,
        data_hash: String,
        document_hashes: Vec<String>,
    ) -> Result<()> {
        let request = &mut ctx.accounts.request;
        request.client = ctx.accounts.client.key();
        request.data_hash = data_hash;
        request.document_hashes = document_hashes;
        request.timestamp = Clock::get()?.unix_timestamp;
        request.access_granted = false;
        request.bump = ctx.bumps.request;
        
        msg!("Request created by: {:?}", ctx.accounts.client.key());
        Ok(())
    }

    pub fn grant_access(ctx: Context<GrantAccess>) -> Result<()> {
        let request = &mut ctx.accounts.request;
        require!(
            request.client == ctx.accounts.client.key(),
            ErrorCode::Unauthorized
        );
        
        request.access_granted = true;
        request.lawyer = Some(ctx.accounts.lawyer.key());
        
        msg!("Access granted to lawyer: {:?}", ctx.accounts.lawyer.key());
        Ok(())
    }

    pub fn revoke_access(ctx: Context<RevokeAccess>) -> Result<()> {
        let request = &mut ctx.accounts.request;
        require!(
            request.client == ctx.accounts.client.key(),
            ErrorCode::Unauthorized
        );
        
        request.access_granted = false;
        request.lawyer = None;
        
        msg!("Access revoked");
        Ok(())
    }
}

#[derive(Accounts)]
pub struct CreateRequest<'info> {
    #[account(
        init,
        payer = client,
        space = 8 + Request::INIT_SPACE,
        seeds = [b"request", client.key().as_ref()],
        bump
    )]
    pub request: Account<'info, Request>,
    
    #[account(mut)]
    pub client: Signer<'info>,
    
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct GrantAccess<'info> {
    #[account(
        mut,
        seeds = [b"request", client.key().as_ref()],
        bump = request.bump,
    )]
    pub request: Account<'info, Request>,
    
    #[account(mut)]
    pub client: Signer<'info>,
    
    /// CHECK: This is the lawyer's public key
    pub lawyer: AccountInfo<'info>,
}

#[derive(Accounts)]
pub struct RevokeAccess<'info> {
    #[account(
        mut,
        seeds = [b"request", client.key().as_ref()],
        bump = request.bump,
    )]
    pub request: Account<'info, Request>,
    
    #[account(mut)]
    pub client: Signer<'info>,
}

#[account]
#[derive(InitSpace)]
pub struct Request {
    pub client: Pubkey,
    #[max_len(64)]
    pub data_hash: String,
    #[max_len(5, 64)]
    pub document_hashes: Vec<String>,
    pub timestamp: i64,
    pub access_granted: bool,
    pub lawyer: Option<Pubkey>,
    pub bump: u8,
}

#[error_code]
pub enum ErrorCode {
    #[msg("Unauthorized access")]
    Unauthorized,
}
