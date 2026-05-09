import React from 'react';
import styled from 'styled-components';

const FooterContainer = styled.footer`
  background-color: var(--dark-color);
  color: var(--white-color);
  padding: 1.5rem 0;
  text-align: center;
  margin-top: 40px;
  box-shadow: 0 -0.125rem 0.25rem rgba(0, 0, 0, 0.075);
`;

const FooterText = styled.p`
  margin: 0;
  font-size: 0.9rem;
`;

const Footer: React.FC = () => {
  return (
    <FooterContainer>
      <FooterText>&copy; {new Date().getFullYear()} Marketplace. Todos os direitos reservados.</FooterText>
    </FooterContainer>
  );
};

export default Footer;
